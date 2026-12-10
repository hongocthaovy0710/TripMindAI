"""Manual provider smoke check; prints public endpoint status only."""
import concurrent.futures
import httpx

URLS = [
    'http://127.0.0.1:8000/api/v1/health',
    'http://127.0.0.1:8000/openapi.json',
    'http://localhost:5173',
    'https://photon.komoot.io/api/?q=Hue,Vietnam&limit=1',
    'https://vi.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=Hue&gsrlimit=2&prop=pageimages&piprop=thumbnail&pithumbsize=600',
    'https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=Hue&gsrlimit=2&prop=pageimages&piprop=thumbnail&pithumbsize=600',
]

def check(url):
    try:
        response = httpx.get(url, timeout=12, follow_redirects=True, headers={'User-Agent': 'TripMindAI/1.0 (travel research demo)'})
        if 'openapi' in url:
            print('Live search endpoint:', '/api/v1/places/search' in response.json().get('paths', {}))
        else:
            print(url, response.status_code, ascii(response.text[:160]))
    except Exception as exc:
        print(url, type(exc).__name__, str(exc))

if __name__ == '__main__':
    list(concurrent.futures.ThreadPoolExecutor(6).map(check, URLS))
