import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLocalItinerary } from '../src/utils/localItinerary.ts';
import { readFileSync } from 'node:fs';
import { normalizeDestination, tripSuggestions } from '../src/utils/tripSuggestions.ts';
import { validateDiscovery } from '../src/utils/geoValidation.ts';

test('a destination outside the catalog uses discovered places and preserves IDs, names and unknown prices', () => {
  const place = { id: 'osm-w-123', destinationId: '', name: 'Đại Nội Huế', category: 'attraction', description: '', image: '', rating: 0, reviewCount: 0, price: 0, priceLabel: 'Chưa có giá', location: 'Huế', tags: [] };
  const trip = buildLocalItinerary('Huế', 2, 3000000, ['culture'], 2, '2026-11-20', [place]);
  assert.equal(trip.destination, 'Huế');
  assert.equal(trip.generationSource, 'openstreetmap');
  assert.equal(trip.itinerary[0].activities[0].placeId, place.id);
  assert.equal(trip.itinerary[0].activities[0].priceUnknown, true);
  assert.equal(trip.destinationId, undefined);
});

test('harvested destinations produce real named stops, credited photos, cover and recommendations', () => {
  const catalog = JSON.parse(readFileSync(new URL('../public/data/discovery.json', import.meta.url), 'utf8'));
  for (const query of ['Huế', 'Ninh Bình', 'Paris']) {
    const discovery = catalog.find(item => item.query === query);
    assert.ok(discovery?.places.length > 0, query);
    const trip = buildLocalItinerary(query, 3, 5000000, ['culture'], 2, '2026-11-20', discovery.places, discovery);
    assert.equal(trip.generationSource, 'multisource');
    assert.equal(trip.coverImage, discovery.coverImage);
    assert.ok(tripSuggestions(trip).experiences.length > 0);
    const actual = trip.itinerary.flatMap(day => day.activities).filter(a => a.placeId);
    assert.ok(actual.length > 0);
    assert.equal(new Set(actual.map(a => a.placeId)).size, actual.length);
    assert.ok(actual.some(a => a.imageCredit?.sourceUrl && a.image));
    assert.ok(actual.every(a => a.sourceUrl));
  }
});

test('international names retain distinct search and favorite identities', () => {
  assert.notEqual(normalizeDestination('京都'), normalizeDestination('東京'));
  assert.equal(normalizeDestination('Huế'), normalizeDestination('hue'));
});

test('Tokyo itinerary rejects a bridge in Ho Chi Minh City even if a provider returns it', () => {
  const place = (id, name, coordinates) => ({ id, name, coordinates, destinationId: '', category: 'attraction', description: '', image: '', rating: 0, reviewCount: 0, price: 0, priceLabel: 'Chưa có giá', location: 'Tokyo', tags: [] });
  const discovery = { query: 'Tokyo, Nhật Bản', destination: 'Tokyo', source: 'Wikipedia', resolutionVersion: 2, coordinates: { lat: 35.68, lng: 139.69 }, places: [
    place('bad', 'Cầu Chữ Y', { lat: 10.75, lng: 106.68 }),
    place('good', 'Meiji Shrine', { lat: 35.676, lng: 139.699 }),
  ] };
  assert.deepEqual(validateDiscovery(discovery).places.map(p => p.id), ['good']);
  const trip = buildLocalItinerary(discovery.query, 1, 5000000, [], 1, '2026-11-20', discovery.places, discovery);
  assert.ok(!trip.itinerary.flatMap(day => day.activities).some(a => a.name === 'Cầu Chữ Y'));
  assert.deepEqual(trip.suggestedPlaces.map(p => p.id), ['good']);
});

test('old discovery snapshots without a verified destination are rejected', () => {
  assert.throws(() => validateDiscovery({ query: 'Tokyo', destination: 'Tokyo Deli, Việt Nam', source: 'Wikipedia', places: [] }), /chưa xác minh/);
});

test('unavailable worldwide destinations are explicitly drafts without invented businesses or prices', () => {
  const trip = buildLocalItinerary('京都', 3, 5000000, [], 1, '2026-11-20');
  assert.equal(trip.generationSource, 'draft');
  assert.equal(trip.destination, '京都');
  assert.equal(trip.itinerary.length, 3);
  for (const activity of trip.itinerary.flatMap(day => day.activities)) {
    assert.equal(activity.location, '京都');
    assert.equal(activity.priceUnknown, true);
    assert.equal(activity.placeId, undefined);
  }
});
