import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import { createServer } from 'vite';
import { destinations } from '../src/data/destinations.ts';
import { buildLocalItinerary } from '../src/utils/localItinerary.ts';
import { readFileSync } from 'node:fs';

// Vite's SSR loader exercises the real TSX components without controlling a user's browser.
const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' }, ssr: { resolve: { externalConditions: ['node', 'module-sync'] } }, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
after(async () => { await server.close(); delete globalThis.localStorage; });
const { default: Preview } = await server.ssrLoadModule('/src/components/ItineraryPreview.tsx');
const { default: Detail } = await server.ssrLoadModule('/src/pages/TripDetailPage.tsx');
const { default: Navbar } = await server.ssrLoadModule('/src/components/Navbar.tsx');
const { AuthProvider } = await server.ssrLoadModule('/src/context/AuthContext.tsx');
const { AppProvider } = await server.ssrLoadModule('/src/context/AppContext.tsx');
const noOp = () => {};

function withProviders(component, location = '/') {
  return React.createElement(StaticRouter, { location }, React.createElement(AuthProvider, null, React.createElement(AppProvider, null, component)));
}

test('generated itinerary renders photos, day selection, save controls and local recommendations for all eight destinations', () => {
  for (const destination of destinations) {
    const trip = buildLocalItinerary(destination.name, 3, 5000000, [], 2, '2026-11-20');
    const html = renderToStaticMarkup(withProviders(React.createElement(Preview, {
      trip, onSave: noOp, onPriorityChange: noOp, onAddPlace: noOp, onSelectHotel: noOp,
    })));
    assert.ok(html.includes(destination.name));
    assert.ok(html.includes('Lưu chuyến đi của tôi'));
    assert.ok(html.includes('Ăn ngon &amp; ăn vặt'));
    assert.ok(html.includes('Thuê xe &amp; di chuyển'));
    assert.ok((html.match(/<img /g) || []).length >= 6);
    assert.ok(!html.includes('NaN'));
  }
});

test('saved legacy itineraries render with current destination photos and all days retained for print', () => {
  const trip = buildLocalItinerary('Hội An', 3, 5000000, [], 2, '2026-11-20');
  trip.coverImage = 'https://example.invalid/old-duplicate.jpg';
  globalThis.localStorage = { getItem: key => key === 'tripmind_trips' ? JSON.stringify([trip]) : null };
  const routes = React.createElement(Routes, null, React.createElement(Route, { path: '/trips/:id', element: React.createElement(Detail) }));
  const html = renderToStaticMarkup(withProviders(routes, `/trips/${trip.id}`));
  assert.ok(html.includes('/images/hoian.jpg'));
  assert.ok(!html.includes('old-duplicate.jpg'));
  assert.equal((html.match(/day-timeline-card/g) || []).length, 3);
  assert.ok(html.includes('Checklist hành lý'));
});

test('signed-in navigation renders a long display name and working discovery links', () => {
  globalThis.localStorage = { getItem: key => key === 'tripmind_user' ? JSON.stringify({ id: 'test', name: 'Hồ Ngọc Thảo Vy và nhóm phát triển', email: 'test@example.com', token: 'test-only' }) : null };
  const html = renderToStaticMarkup(withProviders(React.createElement(Navbar)));
  assert.ok(html.includes('Hồ Ngọc Thảo Vy và nhóm phát triển'));
  assert.ok(html.includes('href="/restaurants"'));
  assert.ok(html.includes('aria-expanded="false"'));
  assert.ok(html.includes('navbar-right'));
});

test('all main screens and place/hotel detail pages render without runtime errors', async () => {
  const screens = [
    ['HomePage', '/', '/'], ['CreateTripPage', '/create-trip', '/create-trip'],
    ['ExplorePage', '/explore', '/explore?destination=danang'], ['HotelsPage', '/hotels', '/hotels?destination=hoian'],
    ['RestaurantsPage', '/restaurants', '/restaurants'], ['TransportPage', '/transport', '/transport'],
    ['TripsPage', '/trips', '/trips'], ['FavoritesPage', '/favorites', '/favorites'],
    ['ProfilePage', '/profile', '/profile'], ['LoginPage', '/register', '/register'],
    ['HotelDetailPage', '/hotels/:id', '/hotels/guide-hotel-0'], ['PlaceDetailPage', '/places/:id', '/places/danang-mi-quang'],
  ];
  for (const [name, path, location] of screens) {
    const { default: Screen } = await server.ssrLoadModule(`/src/pages/${name}.tsx`);
    const routes = React.createElement(Routes, null, React.createElement(Route, { path, element: React.createElement(Screen) }));
    const html = renderToStaticMarkup(withProviders(routes, location));
    assert.ok(html.length > 100, name);
    assert.ok(!html.includes('NaN'), name);
  }
});

test('harvested destination survives an offline backend or timeout and preserves attribution', async () => {
  const catalog = JSON.parse(readFileSync(new URL('../public/data/discovery.json', import.meta.url), 'utf8'));
  const originalFetch = globalThis.fetch;
  let backendError = new TypeError('backend offline');
  globalThis.fetch = async input => {
    if (String(input).startsWith('/api/')) throw backendError;
    return new Response(JSON.stringify(catalog), { headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const { discoverDestination } = await server.ssrLoadModule('/src/utils/discovery.ts');
    const result = await discoverDestination('Huế');
    assert.ok(result.cached);
    assert.ok(result.places.length > 6);
    const trip = buildLocalItinerary('Huế', 3, 5000000, ['culture'], 2, '2026-11-20', result.places, result);
    const html = renderToStaticMarkup(withProviders(React.createElement(Preview, { trip, onSave: noOp, onPriorityChange: noOp, onAddPlace: noOp, onSelectHotel: noOp })));
    assert.ok(html.includes('Wikipedia'));
    assert.ok(html.includes('commons.wikimedia.org/wiki/File:'));
    assert.ok(html.includes('Lưu địa điểm'));
    assert.ok(html.includes('Đánh dấu đã đi'));
    assert.ok(!html.includes('Chưa có giá'));
    assert.ok(!html.includes('activity-price'));
    assert.ok(!html.includes('NaN'));

    backendError = new DOMException('request timed out', 'TimeoutError');
    const controller = new AbortController();
    assert.ok((await discoverDestination('Huế', controller.signal)).cached);
    await assert.rejects(discoverDestination('Uncatalogued destination', controller.signal), /phản hồi quá lâu/);
    controller.abort();
    await assert.rejects(discoverDestination('Huế', controller.signal), { name: 'AbortError' });
  } finally { globalThis.fetch = originalFetch; }
});

test('explore links render the search and selected filters from the URL', async () => {
  const { default: Explore } = await server.ssrLoadModule('/src/pages/ExplorePage.tsx');
  const html = renderToStaticMarkup(withProviders(React.createElement(Explore), '/explore?dest=danang&cat=restaurant&q=Hu%E1%BA%BF'));
  assert.match(html, /aria-label="Tìm địa điểm"[^>]*value="Huế"/);
  assert.match(html, /value="danang" selected=""/);
  assert.match(html, /aria-pressed="true"><span[^>]*>🍜<\/span><span>Nhà hàng/);
});

test('harvested favorite and its detail remain available from persisted place metadata', async () => {
  const catalog = JSON.parse(readFileSync(new URL('../public/data/discovery.json', import.meta.url), 'utf8'));
  const place = catalog.find(item => item.query === 'Huế').places[0];
  const values = { tripmind_favorites: [place.id], tripmind_discovered_places: [place] };
  globalThis.localStorage = { getItem: key => key in values ? JSON.stringify(values[key]) : null };
  const { default: Favorites } = await server.ssrLoadModule('/src/pages/FavoritesPage.tsx');
  const html = renderToStaticMarkup(withProviders(React.createElement(Favorites), '/favorites'));
  assert.ok(html.includes(place.name));
  assert.ok(html.includes('commons.wikimedia.org/wiki/File:'));
  const { default: PlaceDetail } = await server.ssrLoadModule('/src/pages/PlaceDetailPage.tsx');
  const routes = React.createElement(Routes, null, React.createElement(Route, { path: '/places/:id', element: React.createElement(PlaceDetail) }));
  const detail = renderToStaticMarkup(withProviders(routes, `/places/${place.id}`));
  assert.ok(detail.includes(place.name));
  assert.ok(!detail.includes('Không tìm thấy địa điểm'));
});
