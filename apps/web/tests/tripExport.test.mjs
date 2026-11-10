import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeTrip, tripExportFilename } from '../src/utils/tripExport.ts';

test('export contains all days and packing state without account or internal identifiers', () => {
  const trip = {
    id: 'private-trip', userId: 'private-user', token: 'private-token', destination: 'Đà Nẵng',
    days: 2, budget: 100, estimated_cost: 50, preferences: [], status: 'planning',
    itinerary: [
      { day: 1, activities: [{ id: 'private-act', name: '<script>test</script>', cost: 50, priority: 'high' }] },
      { day: 2, activities: [] },
    ],
    packingChecklist: [{ id: 'private-item', text: 'Áo mưa', done: true }],
  };
  const text = serializeTrip(trip, '2026-11-16T00:00:00Z');
  const exported = JSON.parse(text);
  assert.equal(exported.schemaVersion, 1);
  assert.equal(exported.trip.itinerary.length, 2);
  assert.equal(exported.trip.itinerary[0].activities[0].name, '<script>test</script>');
  assert.deepEqual(exported.trip.packingChecklist, [{ text: 'Áo mưa', done: true }]);
  assert.equal(text.includes('private-'), false);
});
test('export filenames are portable, including names without latin characters', () => {
  assert.equal(tripExportFilename('Đà Nẵng / Hội An'), 'tripmind-da-nang-hoi-an.json');
  assert.equal(tripExportFilename('東京'), 'tripmind-lich-trinh.json');
});
