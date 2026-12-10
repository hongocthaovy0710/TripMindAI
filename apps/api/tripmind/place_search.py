"""Independent Wikipedia, Commons and OpenStreetMap discovery with durable cache."""
import html
import hashlib
import json
import math
import os
import re
import sqlite3
import time
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote

import httpx

CACHE_PATH = Path(os.getenv('TRIPMIND_DISCOVERY_DB', str(Path(__file__).with_name('discovery.db'))))
HEADERS = {'User-Agent': 'TripMindAI/1.1 (educational travel discovery; public API client)'}
RESOLUTION_VERSION = 2


class DestinationResolutionError(ValueError):
    pass


def normalized(value):
    value = unicodedata.normalize('NFD', value.casefold().replace('đ', 'd'))
    return ''.join(c for c in value if c.isalnum())


def cached(query, data=None):
    with sqlite3.connect(CACHE_PATH, timeout=3) as conn:
        conn.execute('CREATE TABLE IF NOT EXISTS discovery (query TEXT PRIMARY KEY, fetched REAL, data TEXT)')
        if data is not None:
            conn.execute('INSERT OR REPLACE INTO discovery VALUES (?,?,?)', (normalized(query), time.time(), json.dumps(data, ensure_ascii=False)))
            return None
        row = conn.execute('SELECT fetched,data FROM discovery WHERE query=?', (normalized(query),)).fetchone()
        return (row[0], json.loads(row[1])) if row else None


def distance(a, b):
    lat1, lon1, lat2, lon2 = map(math.radians, [a['lat'], a['lng'], b['lat'], b['lng']])
    h = math.sin((lat2 - lat1) / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin((lon2 - lon1) / 2) ** 2
    return 6371000 * 2 * math.asin(min(1, math.sqrt(h)))


def get_json(client, url, **params):
    response = client.get(url, params=params)
    if response.status_code in (429, 502, 503, 504):
        retry_after = response.headers.get('Retry-After', '1')
        delay = float(retry_after) if retry_after.isdigit() else 1
        if delay <= 2:
            time.sleep(max(1, delay))
            response = client.get(url, params=params)
    response.raise_for_status()
    result = response.json()
    if 'error' in result:
        raise ValueError('Provider rejected query')
    return result


def wiki_query(client, lang, **params):
    result = get_json(client, f'https://{lang}.wikipedia.org/w/api.php', action='query', format='json', **params)
    return list(result.get('query', {}).get('pages', {}).values())


def resolve_wiki(client, lang, query):
    query = query.split(',')[0].strip()
    search_text = ''.join(c for c in unicodedata.normalize('NFD', query.replace('đ', 'd').replace('Đ', 'D')) if not unicodedata.combining(c))
    pages = wiki_query(client, lang, generator='search', gsrsearch=search_text, gsrlimit=5,
                       prop='coordinates|pageimages|info', colimit='max', inprop='url', piprop='thumbnail|name', pilimit=5, pithumbsize=1000, pilicense='free')
    pages = [p for p in pages if p.get('coordinates')]
    pages.sort(key=lambda p: (normalized(p['title']) != normalized(query), p.get('index', 99)))
    if not pages:
        return None
    p = pages[0]
    coord = p['coordinates'][0]
    return {'name': p['title'], 'coordinates': {'lat': coord['lat'], 'lng': coord['lon']}, 'page': p, 'lang': lang}


def resolve_photon(client, query):
    result = get_json(client, 'https://photon.komoot.io/api/', q=query, limit=10)
    features = result.get('features', [])
    if not features:
        return None
    # Search also returns businesses named after cities (e.g. Tokyo Deli in Vietnam).
    # Those are never valid anchors for a destination itinerary.
    kinds = ('city', 'town', 'village', 'municipality', 'state', 'province', 'island', 'archipelago', 'country', 'county', 'district', 'region')
    administrative = [f for f in features if (f['properties'].get('osm_key') == 'place' and f['properties'].get('osm_value') in kinds) or
                      (f['properties'].get('osm_key') == 'boundary' and f['properties'].get('type') in kinds)]
    if not administrative:
        return None
    city = normalized(query.split(',')[0])
    administrative.sort(key=lambda f: normalized(f['properties'].get('name', '')) != city)
    feature = administrative[0]
    p = feature['properties']
    lon, lat = feature['geometry']['coordinates'][:2]
    label = ', '.join(dict.fromkeys(p[k] for k in ('name', 'state', 'country') if p.get(k)))
    return {'name': label, 'localName': p.get('name', ''), 'coordinates': {'lat': lat, 'lng': lon}, 'kind': 'destination'}


def choose_destination(query, mapped, articles):
    city = normalized(query.split(',')[0])
    def city_name(name):
        name = re.sub(r'^(thành phố|tỉnh|đặc khu)\s+', '', name, flags=re.I)
        return normalized(re.sub(r'\s*\((thành phố[^)]*|tỉnh|city|province|provincial city)\)$', '', name, flags=re.I))
    exact = [p for p in articles if city_name(p['name']) == city]
    # Exact encyclopedic identity wins over a distant map suggestion. Never relabel
    # a restaurant's location as the city the user typed.
    if exact:
        if any(distance(exact[0]['coordinates'], item['coordinates']) > 100000 for item in exact[1:]):
            raise DestinationResolutionError('Tên điểm đến trùng nhiều nơi. Hãy nhập rõ thành phố và quốc gia.')
        chosen = exact[0]
        return {**chosen, 'query': query, 'resolutionVersion': RESOLUTION_VERSION}
    if mapped and mapped.get('kind') == 'destination' and city_name(mapped.get('localName', '')) == city:
        return {**mapped, 'query': query, 'resolutionVersion': RESOLUTION_VERSION}
    raise DestinationResolutionError('Chưa xác minh được thành phố này. Hãy nhập tên thành phố rõ ràng, ví dụ Tokyo hoặc Huế, Việt Nam.')


def category(tags):
    amenity = tags.get('amenity', '')
    if amenity in ('restaurant', 'fast_food', 'food_court', 'bar'):
        return 'restaurant'
    if amenity == 'cafe':
        return 'cafe'
    if tags.get('tourism') in ('hotel', 'hostel', 'guest_house'):
        return 'hotel'
    if tags.get('shop') or amenity == 'marketplace':
        return 'shopping'
    return 'attraction'


def base_place(ident, name, destination, coordinates, source_url, source):
    return {'id': ident, 'destinationId': '', 'name': name, 'category': 'attraction',
            'location': destination, 'description': '', 'image': '', 'rating': 0, 'reviewCount': 0,
            'price': 0, 'priceLabel': 'Chưa có giá', 'tags': [source], 'coordinates': coordinates,
            'sourceUrl': source_url, 'dataSource': source}


def osm_nearby(client, destination):
    c = destination['coordinates']
    query = f'[out:json][timeout:7];nwr(around:15000,{c["lat"]},{c["lng"]})[name][~"^(tourism|amenity|historic)$"~"^(attraction|museum|viewpoint|restaurant|cafe|marketplace|monument|castle|hotel)$"];out center 60;'
    response = client.get('https://overpass-api.de/api/interpreter', params={'data': query}, timeout=5)
    response.raise_for_status()
    data = response.json()
    places = []
    for item in data.get('elements', []):
        tags, center = item.get('tags', {}), item.get('center', item)
        if not tags.get('name') or 'lat' not in center or 'lon' not in center:
            continue
        kind = item['type']
        place = base_place(f'osm-{kind[0]}-{item["id"]}', tags['name'], destination['name'],
                           {'lat': center['lat'], 'lng': center['lon']}, f'https://www.openstreetmap.org/{kind}/{item["id"]}', 'OpenStreetMap')
        place.update(category=category(tags), description='Địa điểm trên OpenStreetMap. Kiểm tra giá và giờ mở cửa trước khi ghé.',
                     openHours=tags.get('opening_hours'), wikidata=tags.get('wikidata'))
        places.append(place)
    return places


def voyage_nearby(client, destination):
    title = ''.join(c for c in unicodedata.normalize('NFD', destination['query'].split(',')[0].replace('đ', 'd').replace('Đ', 'D')) if not unicodedata.combining(c))
    data = get_json(client, 'https://en.wikivoyage.org/w/api.php', action='parse', format='json', page=title, prop='wikitext', redirects=1)
    parsed = data.get('parse', {})
    return voyage_listings(parsed.get('wikitext', {}).get('*', ''), parsed.get('pageid', 0), parsed.get('title', title), destination)


def voyage_listings(text, page_id, title, destination):
    result = []
    kinds = {'see': 'attraction', 'do': 'activity', 'eat': 'restaurant', 'drink': 'cafe', 'buy': 'shopping', 'sleep': 'hotel'}
    for match in re.finditer(r'\{\{(see|do|eat|drink|buy|sleep)\s*\|', text, re.I):
        # Balance nested templates so a {{price}} or {{lang}} doesn't truncate a listing.
        depth, end = 1, match.end()
        for token in re.finditer(r'\{\{|\}\}', text[match.end():]):
            depth += 1 if token.group() == '{{' else -1
            if depth == 0:
                end = match.end() + token.start()
                break
        if depth:
            continue
        fields = re.split(r'\|\s*([a-z_]+)\s*=', '|' + text[match.end():end], flags=re.I)
        values = {fields[i].lower(): fields[i + 1].strip() for i in range(1, len(fields) - 1, 2)}
        def label(value):
            value = re.sub(r'\[\[(?:[^]|]+\|)?([^]]+)\]\]', r'\1', value)
            return plain(re.sub(r'\{\{.*?\}\}', '', value, flags=re.S).replace("''", ''))
        name = label(values.get('name', ''))
        if not name or len(name) > 180:
            continue
        alt = label(values.get('alt', ''))
        if re.search('[À-ỹ]', alt) and len(alt) < 100:
            name = alt.split('/')[0].strip()
        coordinates = None
        try:
            coordinates = {'lat': float(values['lat']), 'lng': float(values['long'])}
        except (KeyError, ValueError):
            pass
        if coordinates and distance(coordinates, destination['coordinates']) > 80000:
            continue
        ident = f'voyage-{page_id}-' + hashlib.sha256(name.encode()).hexdigest()[:12]
        source = f'https://en.wikivoyage.org/wiki/{quote(title.replace(" ", "_"))}'
        place = base_place(ident, name, destination['name'], coordinates, source, 'Wikivoyage')
        if coordinates is None:
            place.pop('coordinates')
        place.update(category=kinds[match[1].lower()],
                     location=', '.join(filter(None, [label(values.get('address', '')), destination['name']])),
                     description=f'Địa điểm trong cẩm nang Wikivoyage về {destination["name"]}. Thông tin có thể thay đổi; kiểm tra tình trạng hoạt động và giá trước khi đi.',
                     wikidata=values.get('wikidata'), _imageFile=values.get('image'))
        result.append(place)
    return result[:80]


ADMIN_TITLE = re.compile(r'^(phường|xã|huyện|quận|thị xã|tỉnh|district|ward|commune)\b', re.I)
TOURISM = re.compile(r'palace|temple|museum|castle|beach|park|monument|pagoda|tomb|bridge|lake|cave|heritage|garden|market|gate|citadel|shrine|cathedral|church|monastery|chùa|lăng|đền|điện|cầu|hồ |núi|bảo tàng|di tích|khu du lịch|bãi |hang |vườn|đại nội|tháp|hoàng thành|miếu|cung |lâu|đình|chợ|nhà thờ|suối|công viên|ghềnh', re.I)
NON_PLACE = re.compile(r'^(bộ |sở |tập đoàn|công ty)|sự cố|vụ |trận |chiến dịch|biểu tình|thảm sát|điện mặt trời|điện gió|thủy điện|nhà máy|university|power station|ministry|attack|massacre|battle|disaster|earthquake|bombing|offensive|invasion|shootings', re.I)


def clean_discovery(data):
    places = [p for p in data['places'] if not NON_PLACE.search(p['name']) and
              (p.get('dataSource') != 'Wikipedia' or p.get('tourismVerified') or TOURISM.search(p['name']))]
    return {**data, 'places': places}


def wiki_nearby(client, lang, destination):
    c = destination['coordinates']
    pages = wiki_query(client, lang, generator='geosearch', ggscoord=f'{c["lat"]}|{c["lng"]}',
                       ggsradius=10000, ggslimit=40, prop='coordinates|pageimages|info|categories|pageprops',
                       colimit='max', piprop='thumbnail|name', pilimit=40, pithumbsize=800, pilicense='free', inprop='url', cllimit=15)
    result = wiki_places(pages, lang, destination, 16000)
    if len(result) < 8:
        # Rural regions often have sparse geotags within MediaWiki's 10 km limit.
        terms = '(du lịch OR chùa OR núi OR hang OR đền OR hồ)' if lang == 'vi' else '(tourism OR temple OR museum OR cave OR mountain OR park)'
        try:
            more = wiki_query(client, lang, generator='search', gsrsearch=f'"{destination["query"]}" {terms}', gsrlimit=20,
                              prop='coordinates|pageimages|info|categories|pageprops', colimit='max',
                              piprop='thumbnail|name', pilimit=20, pithumbsize=800, pilicense='free', inprop='url', cllimit=15)
        except (httpx.HTTPError, ValueError):
            if result:
                return result
            raise
        result.extend(wiki_places(more, lang, destination, 80000))
    return merge_places(result)


def wiki_places(pages, lang, destination, radius):
    c = destination['coordinates']
    result = []
    for page in pages:
        title = page['title']
        coords = page.get('coordinates', [])
        cats = ' '.join(item['title'] for item in page.get('categories', []))
        if not coords or ADMIN_TITLE.search(title) or NON_PLACE.search(title) or normalized(title) == normalized(destination['query']):
            continue
        if not TOURISM.search(title) and not re.search(r'Bảo tàng|Chùa|Đền |Cung điện|Di tích|Công viên|Hang động|Bãi biển|Museums|Temples|Pagodas|Parks|Beaches|Monuments|Historic sites', cats, re.I):
            continue
        coord = {'lat': coords[0]['lat'], 'lng': coords[0]['lon']}
        if distance(c, coord) > radius:
            continue
        place = base_place(f'wiki-{lang}-{page["pageid"]}', title, destination['name'], coord,
                           page.get('fullurl') or f'https://{lang}.wikipedia.org/wiki/{quote(title)}', 'Wikipedia')
        place.update(description=page.get('extract') or f'Tìm hiểu {title} trên Wikipedia. Cách tâm điểm tìm kiếm khoảng {round(distance(c, coord) / 1000)} km (đường thẳng). Kiểm tra quãng đường di chuyển trước khi đi.',
                     _imageFile=page.get('pageimage'), wikidata=page.get('pageprops', {}).get('wikibase_item'), tourismVerified=True)
        result.append(place)
    return result


def plain(value):
    return html.unescape(re.sub('<[^>]+>', '', value or '')).strip()


def commons_images(client, files):
    if not files:
        return {}
    files = list(dict.fromkeys(files))
    if len(files) > 12:
        photos = {}
        for offset in range(0, len(files), 12):
            try:
                photos.update(commons_images(client, files[offset:offset + 12]))
            except (httpx.HTTPError, ValueError):
                continue
        return photos
    data = get_json(client, 'https://commons.wikimedia.org/w/api.php', action='query', format='json',
                    titles='|'.join('File:' + name for name in dict.fromkeys(files)),
                    prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=800)
    result = {}
    for page in data.get('query', {}).get('pages', {}).values():
        info = (page.get('imageinfo') or [{}])[0]
        meta = info.get('extmetadata', {})
        license_name = plain(meta.get('LicenseShortName', {}).get('value', ''))
        if not info.get('thumburl') or not re.search(r'CC|public domain|GFDL', license_name, re.I):
            continue
        result[page['title'].removeprefix('File:').replace(' ', '_')] = {
            'url': info['thumburl'], 'sourceUrl': info.get('descriptionurl', ''),
            'author': plain(meta.get('Artist', {}).get('value', '')),
            'license': license_name, 'licenseUrl': meta.get('LicenseUrl', {}).get('value', ''),
        }
    return result


def merge_places(places):
    result = []
    for place in places:
        duplicate = next((p for p in result if (p.get('wikidata') and p['wikidata'] == place.get('wikidata')) or
                          (normalized(p['name']) == normalized(place['name']) and
                           (not p.get('coordinates') or not place.get('coordinates') or distance(p['coordinates'], place['coordinates']) < 500))), None)
        if duplicate:
            if place.get('image') and not duplicate.get('image'):
                duplicate.update(image=place['image'], imageCredit=place['imageCredit'])
            continue
        result.append(place)
    return sorted(result, key=lambda p: (not bool(p.get('image')), p['dataSource'] != 'Wikipedia'))


def search_places(query: str, refresh=False) -> dict:
    query = query.strip()
    previous = cached(query)
    # Old caches may have been collected around a business with the city's name.
    if previous and previous[1].get('resolutionVersion') != RESOLUTION_VERSION:
        previous = None
    if not previous and ',' in query:
        canonical = cached(query.split(',')[0].strip())
        if canonical and canonical[1].get('resolutionVersion') == RESOLUTION_VERSION:
            previous = (canonical[0], {**canonical[1], 'query': query})
    if previous and clean_discovery(previous[1])['places'] and not refresh and time.time() - previous[0] < 86400 * 7:
        return {**clean_discovery(previous[1]), 'cached': True}
    warnings = []
    with httpx.Client(timeout=9, follow_redirects=True, headers=HEADERS) as client, ThreadPoolExecutor(max_workers=4) as pool:
        def safe(future, fallback, name):
            try:
                return future.result()
            except (httpx.HTTPError, ValueError, KeyError, TypeError, IndexError) as exc:
                status = f' HTTP {exc.response.status_code}' if isinstance(exc, httpx.HTTPStatusError) else ''
                warnings.append(f'{name}: {type(exc).__name__}{status}')
                return fallback

        photon = pool.submit(resolve_photon, client, query)
        vi = pool.submit(resolve_wiki, client, 'vi', query)
        en = pool.submit(resolve_wiki, client, 'en', query)
        mapped = safe(photon, None, 'Photon')
        articles = [p for p in (safe(vi, None, 'Wikipedia (vi)'), safe(en, None, 'Wikipedia (en)')) if p]
        destination = choose_destination(query, mapped, articles)
        tasks = [(pool.submit(wiki_nearby, client, lang, destination), f'Wikipedia ({lang})') for lang in ('vi', 'en')]
        tasks.append((pool.submit(osm_nearby, client, destination), 'OpenStreetMap'))
        tasks.append((pool.submit(voyage_nearby, client, destination), 'Wikivoyage'))
        places = []
        for future, name in tasks:
            places.extend(safe(future, [], name))
        cover_page = next((p['page'] for p in articles if distance(p['coordinates'], destination['coordinates']) < 50000 and p['page'].get('pageimage')), {})
        files = [p['_imageFile'] for p in places if p.get('_imageFile')]
        if cover_page.get('pageimage'):
            files.append(cover_page['pageimage'])
        photos = safe(pool.submit(commons_images, client, files[:48]), {}, 'Wikimedia Commons')
        for p in places:
            credit = photos.get((p.pop('_imageFile', '') or '').replace(' ', '_'))
            if credit:
                p.update(image=credit['url'], imageCredit=credit)
            elif previous:
                old = next((item for item in previous[1]['places'] if item['id'] == p['id'] and item.get('imageCredit')), None)
                if old:
                    p.update(image=old['image'], imageCredit=old['imageCredit'])
        # Recheck at the aggregation boundary, including independent providers.
        places = merge_places([p for p in places if not p.get('coordinates') or distance(p['coordinates'], destination['coordinates']) <= 80000])
        cover = photos.get(cover_page.get('pageimage', '').replace(' ', '_')) or next((p['imageCredit'] for p in places if p.get('imageCredit')), None)
        sources = list(dict.fromkeys(p['dataSource'] for p in places))
        data = {'places': places, 'destination': destination['name'], 'query': query, 'coordinates': destination['coordinates'],
                'coverImage': cover['url'] if cover else next((p['image'] for p in places if p['image']), ''),
                'coverCredit': cover, 'source': ' + '.join(sources), 'warnings': warnings, 'cached': False,
                'resolutionVersion': RESOLUTION_VERSION,
                'fetchedAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
        if places:
            cached(query, data)
        elif previous:
            return {**clean_discovery(previous[1]), 'cached': True, 'warnings': warnings}
        elif warnings:
            raise httpx.ConnectError('Các nguồn dữ liệu đang gián đoạn, chưa lấy được địa điểm')
        return data
