import httpx
import pytest
from tripmind import place_search as ps


pytestmark = pytest.mark.discovery


@pytest.fixture(autouse=True)
def discovery_db(monkeypatch, tmp_path):
    monkeypatch.setattr(ps, 'CACHE_PATH', tmp_path / 'discovery.db')


def wikipedia_place():
    return {**ps.base_place('wiki-vi-123', 'Đại Nội Huế', 'Huế', {'lat': 16.47, 'lng': 107.58},
                            'https://vi.wikipedia.org/wiki/Huế', 'Wikipedia'), '_imageFile': 'Hue.jpg', 'wikidata': 'Q123'}


def test_wikipedia_survives_failed_map_provider_and_is_persisted(monkeypatch, client):
    monkeypatch.setattr(ps, 'resolve_photon', lambda *_: {'name': 'Huế', 'localName': 'Huế', 'kind': 'destination', 'coordinates': {'lat': 16.46, 'lng': 107.58}})
    monkeypatch.setattr(ps, 'resolve_wiki', lambda *_: None)
    monkeypatch.setattr(ps, 'wiki_nearby', lambda client, lang, dest: [wikipedia_place()] if lang == 'vi' else [])
    monkeypatch.setattr(ps, 'voyage_nearby', lambda *_: [])

    def offline(*args):
        raise httpx.ConnectError('offline')

    monkeypatch.setattr(ps, 'osm_nearby', offline)
    credit = {'url': 'https://upload.wikimedia.org/hue.jpg', 'sourceUrl': 'https://commons.wikimedia.org/wiki/File:Hue.jpg',
              'author': 'Photographer', 'license': 'CC BY-SA 4.0', 'licenseUrl': 'https://creativecommons.org/licenses/by-sa/4.0/'}
    monkeypatch.setattr(ps, 'commons_images', lambda *_: {'Hue.jpg': credit})
    data = client.get('/api/v1/places/search', params={'q': 'Huế'}).json()['data']
    assert data['places'][0]['name'] == 'Đại Nội Huế'
    assert data['places'][0]['imageCredit'] == credit
    assert data['places'][0]['priceLabel'] == 'Chưa có giá'
    assert data['coverCredit'] == credit
    assert data['source'] == 'Wikipedia'
    assert 'OpenStreetMap' in data['warnings'][0]
    monkeypatch.setattr(ps, 'resolve_photon', offline)
    assert ps.search_places('hue')['cached'] is True


def test_wikipedia_geosearch_requests_all_coordinates_and_excludes_wards(monkeypatch):
    requested = {}

    def pages(client, lang, **params):
        requested.update(params)
        return [
            {'pageid': 1, 'title': 'Đại Nội Huế', 'coordinates': [{'lat': 16.47, 'lon': 107.58}], 'pageimage': 'Hue.jpg'},
            {'pageid': 2, 'title': 'Phường Phú Xuân', 'coordinates': [{'lat': 16.47, 'lon': 107.58}]},
            {'pageid': 3, 'title': 'Far away temple', 'coordinates': [{'lat': 20, 'lon': 107}]},
        ]
    monkeypatch.setattr(ps, 'wiki_query', pages)
    result = ps.wiki_nearby(None, 'vi', {'name': 'Huế', 'query': 'Huế', 'coordinates': {'lat': 16.46, 'lng': 107.58}})
    assert requested['colimit'] == 'max'  # default limit 10 previously hid most articles
    assert [p['name'] for p in result] == ['Đại Nội Huế']


def test_only_images_with_reusable_license_have_attribution(monkeypatch):
    monkeypatch.setattr(ps, 'get_json', lambda *a, **k: {'query': {'pages': {
        '1': {'title': 'File:Hue.jpg', 'imageinfo': [{'thumburl': 'https://upload.wikimedia.org/hue.jpg', 'descriptionurl': 'source',
              'extmetadata': {'LicenseShortName': {'value': 'CC BY-SA 4.0'}, 'Artist': {'value': '<a>Name</a>'}}}]},
        '2': {'title': 'File:Copyright.jpg', 'imageinfo': [{'thumburl': 'restricted', 'extmetadata': {'LicenseShortName': {'value': 'All rights reserved'}}}]},
    }}})
    photos = ps.commons_images(None, ['Hue.jpg', 'Copyright.jpg'])
    assert photos['Hue.jpg']['author'] == 'Name'
    assert 'Copyright.jpg' not in photos


def test_duplicate_wikidata_places_merge_without_losing_photos():
    a = wikipedia_place()
    b = {**a, 'name': 'Imperial City', 'image': 'photo', 'imageCredit': {'license': 'CC0'}}
    result = ps.merge_places([a, b])
    assert len(result) == 1
    assert result[0]['image'] == 'photo'


def test_provider_failure_is_actionable(monkeypatch, client):
    def unavailable(query):
        raise httpx.ConnectError('offline')
    monkeypatch.setattr('tripmind.main.search_places', unavailable)
    response = client.get('/api/v1/places/search', params={'q': 'Tokyo'})
    assert response.status_code == 503
    assert 'trực tuyến' in response.json()['detail']


def test_search_rejects_invalid_query(client):
    assert client.get('/api/v1/places/search', params={'q': 'x'}).status_code == 422


def test_wikivoyage_supplies_actual_listings_and_does_not_invent_coordinates():
    text = '{{see\n| name=Ancient temple | alt=Đền cổ\n| address=12 Main street | lat= | long=\n| content=Visit {{lang|vi|temple}} today.\n}}\n{{eat|name=Local Kitchen|lat=16.46|long=107.58|address=5 River street}}'
    places = ps.voyage_listings(text, 123, 'Hue', {'name': 'Huế', 'coordinates': {'lat': 16.46, 'lng': 107.58}})
    assert len(places) == 2
    assert places[0]['name'] == 'Đền cổ'
    assert 'coordinates' not in places[0]
    assert places[1]['category'] == 'restaurant'
    assert places[1]['coordinates'] == {'lat': 16.46, 'lng': 107.58}
    assert all(p['sourceUrl'].startswith('https://en.wikivoyage.org/wiki/') for p in places)


def test_non_tourism_articles_are_removed_from_old_cache():
    names = ['Sự cố sập nhịp dẫn cầu Cần Thơ', 'Thủy điện Sông Lô 2', 'Bộ Giao thông và Du lịch', 'Chùa Thiên Mụ']
    data = {'places': [{**wikipedia_place(), 'name': name} for name in names]}
    assert [p['name'] for p in ps.clean_discovery(data)['places']] == ['Chùa Thiên Mụ']


def test_tokyo_deli_is_not_a_destination(monkeypatch):
    monkeypatch.setattr(ps, 'get_json', lambda *a, **k: {'features': [{
        'properties': {'name': 'Tokyo Deli', 'osm_key': 'amenity', 'osm_value': 'restaurant', 'country': 'Việt Nam'},
        'geometry': {'coordinates': [106.68, 10.75]},
    }]})
    assert ps.resolve_photon(None, 'Tokyo, Nhật Bản') is None


def test_exact_tokyo_identity_wins_over_a_wrong_country_suggestion():
    restaurant = {'name': 'Tokyo Deli', 'coordinates': {'lat': 10.75, 'lng': 106.68}}
    tokyo = {'name': 'Tokyo', 'coordinates': {'lat': 35.68, 'lng': 139.69}}
    result = ps.choose_destination('Tokyo, Nhật Bản', restaurant, [tokyo])
    assert result['coordinates'] == tokyo['coordinates']
    assert result['name'] == 'Tokyo'
    assert result['resolutionVersion'] == 2


def test_unconfirmed_restaurant_anchor_fails_instead_of_generating_vietnam_trip():
    with pytest.raises(ps.DestinationResolutionError):
        ps.choose_destination('Tokyo, Nhật Bản', {'name': 'Tokyo Deli', 'coordinates': {'lat': 10.75, 'lng': 106.68}}, [])
