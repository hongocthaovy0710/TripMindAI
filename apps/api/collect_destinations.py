"""Fetch public travel data and export an attributed offline catalog for the web.

Usage: python collect_destinations.py --query "Huế" --query "Ninh Bình"
       python collect_destinations.py --defaults
"""
import argparse
import json
from pathlib import Path
import time
import hashlib
from urllib.parse import urlparse
import httpx

from tripmind.place_search import search_places

DEFAULTS = ['Huế', 'Ninh Bình', 'Quy Nhơn', 'Hà Giang', 'Cần Thơ', 'Vũng Tàu', 'Tokyo', 'Paris']
parser = argparse.ArgumentParser()
parser.add_argument('--query', action='append', default=[])
parser.add_argument('--defaults', action='store_true')
parser.add_argument('--refresh', action='store_true')
parser.add_argument('--download-images', action='store_true')
parser.add_argument('--pause', type=float, default=3)
args = parser.parse_args()
target = Path(__file__).resolve().parents[1] / 'web/public/data/discovery.json'
target.parent.mkdir(parents=True, exist_ok=True)
catalog = json.loads(target.read_text(encoding='utf-8')) if target.exists() else []
queries = DEFAULTS if args.defaults else args.query
if args.download_images and not queries:
    queries = [item['query'] for item in catalog]
def local_photo(url):
    if not url or url.startswith('/'):
        return url
    if urlparse(url).hostname not in ('upload.wikimedia.org', 'thumb.wikimedia.org'):
        return url
    image_dir = target.parent.parent / 'images/discovered'
    image_dir.mkdir(parents=True, exist_ok=True)
    filename = hashlib.sha256(url.encode()).hexdigest()[:20] + '.jpg'
    path = image_dir / filename
    if not path.exists():
        try:
            response = httpx.get(url, timeout=10, follow_redirects=True, headers={'User-Agent': 'TripMindAI/1.1 (educational travel demo)'})
            response.raise_for_status()
            if 'image/jpeg' not in response.headers.get('content-type', '') or len(response.content) > 8_000_000:
                return url
            path.write_bytes(response.content)
        except httpx.HTTPError:
            return url
    return '/images/discovered/' + filename

for index, query in enumerate(queries):
    if index and args.pause:
        time.sleep(args.pause)
    start = time.monotonic()
    try:
        data = search_places(query, refresh=args.refresh)
        if args.download_images:
            data['coverImage'] = local_photo(data.get('coverImage'))
            for place in data['places'][:8]:
                place['image'] = local_photo(place['image'])
        print(ascii(query), len(data['places']), 'places;', sum(bool(p['image']) for p in data['places']),
              'photos;', data['source'], 'warnings:', data.get('warnings'), f'{time.monotonic()-start:.1f}s', flush=True)
        if data['places']:
            catalog = [item for item in catalog if item['query'] != query] + [data]
            target.write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding='utf-8')
    except Exception as exc:
        print(ascii(query), type(exc).__name__, str(exc).encode('ascii', 'backslashreplace').decode(), flush=True)
