import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeTrip, serializeTripCalendar, tripExportFilename } from '../src/utils/tripExport.ts';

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

test('calendar export supports old trips and uses an exclusive end date across years', () => {
  const trip = { id: 'trip-1', destination: 'Hội An, Việt Nam', startDate: '2026-12-30', days: 3 };
  const calendar = serializeTripCalendar(trip, new Date('2026-12-10T12:00:00Z'));
  assert.match(calendar, /DTSTART;VALUE=DATE:20261230\r\nDTEND;VALUE=DATE:20270102/);
  assert.match(calendar, /DTSTAMP:20261210T120000Z/);
  assert.ok(calendar.includes('LOCATION:Hội An\\, Việt Nam\r\n'));
  assert.equal(serializeTripCalendar({ ...trip, startDate: '2026-02-30' }), undefined);
});

test('calendar folds Unicode lines without cutting characters', () => {
  const destination = 'Đắk Lắk '.repeat(20);
  const calendar = serializeTripCalendar({ id: 'trip-2', destination, startDate: '2026-12-10', days: 1 });
  assert.ok(calendar.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
  assert.ok(calendar.replace(/\r\n /g, '').includes(`LOCATION:${destination}\r\n`));
});
