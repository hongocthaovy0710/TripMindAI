import test from 'node:test';
import assert from 'node:assert/strict';
import { selectTrips } from '../src/utils/tripSearch.ts';

const trips = [
  { id: 'a', destination: 'Đà Nẵng', budget: 500, status: 'planning', created_at: '2026-10-01' },
  { id: 'b', destination: 'Đà Lạt', budget: 200, status: 'completed', created_at: '2026-10-02' },
  { id: 'c', destination: 'Hội An', budget: 300, status: 'planning' },
];

test('search ignores Vietnamese accents, letter đ and surrounding spaces', () => {
  assert.deepEqual(selectTrips(trips, ' DA NANG ', 'all', 'newest').map(t => t.id), ['a']);
});
test('search and status combine and sorting leaves original order intact', () => {
  assert.deepEqual(selectTrips(trips, 'da', 'completed', 'newest').map(t => t.id), ['b']);
  assert.deepEqual(selectTrips(trips, '', 'all', 'budget-asc').map(t => t.id), ['b', 'c', 'a']);
  assert.deepEqual(selectTrips(trips, '', 'all', 'newest').map(t => t.id), ['b', 'a', 'c']);
  assert.deepEqual(trips.map(t => t.id), ['a', 'b', 'c']);
});
