import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import { createServer } from 'vite';
import { destinations } from '../src/data/destinations.ts';
import { buildLocalItinerary } from '../src/utils/localItinerary.ts';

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
    const html = renderToStaticMarkup(React.createElement(StaticRouter, null, React.createElement(Preview, {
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
