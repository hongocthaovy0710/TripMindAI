"""Revalidate the bundled catalog's destination anchors after resolver changes."""
import json
import argparse
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import httpx
from tripmind.place_search import HEADERS, cached, choose_destination, clean_discovery, distance, resolve_photon, resolve_wiki

target = Path(__file__).resolve().parents[1] / 'web/public/data/discovery.json'
catalog = json.loads(target.read_text(encoding='utf-8'))
parser = argparse.ArgumentParser()
parser.add_argument('--include', action='append', default=[])
args = parser.parse_args()
for query in args.include:
    old = cached(query)
    if old and not any(item['query'] == query for item in catalog):
        catalog.append(old[1])
repaired = []
with httpx.Client(timeout=10, headers=HEADERS, follow_redirects=True) as client, ThreadPoolExecutor(max_workers=3) as pool:
    def attempt(future):
        try:
            return future.result()
        except (httpx.HTTPError, ValueError, KeyError):
            return None
    for item in catalog:
        query = item['query']
        photon = pool.submit(resolve_photon, client, query)
        vi = pool.submit(resolve_wiki, client, 'vi', query)
        en = pool.submit(resolve_wiki, client, 'en', query)
        try:
            anchor = choose_destination(query, attempt(photon), [p for p in (attempt(vi), attempt(en)) if p])
            if item.get('coordinates') and distance(item['coordinates'], anchor['coordinates']) > 80000:
                print(ascii(query), 'old anchor rejected; fetch fresh data', flush=True)
                continue
            data = clean_discovery(item)
            data['places'] = [p for p in data['places'] if not p.get('coordinates') or distance(p['coordinates'], anchor['coordinates']) <= 80000]
            data.update(coordinates=anchor['coordinates'], destination=anchor['name'], resolutionVersion=2)
            if data['places']:
                repaired.append(data)
                cached(query, data)
                print(ascii(query), len(data['places']), 'places revalidated', flush=True)
        except ValueError as exc:
            print(ascii(query), 'not verified:', ascii(str(exc)), flush=True)
        time.sleep(1)
if not repaired:
    raise SystemExit('No destination verified; catalog left unchanged')
target.write_text(json.dumps(repaired, ensure_ascii=False, indent=2), encoding='utf-8')
