import type { Trip, TripStatus } from '../types/index.ts';

export type TripSort = 'newest' | 'budget-asc' | 'destination';

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
}

export function selectTrips(trips: Trip[], query: string, status: TripStatus | 'all', sort: TripSort): Trip[] {
  const search = normalize(query.trim());
  const result = trips.filter((trip) =>
    (status === 'all' || trip.status === status) && normalize(trip.destination).includes(search)
  );
  return result.sort((a, b) => {
    if (sort === 'budget-asc') return a.budget - b.budget;
    if (sort === 'destination') return a.destination.localeCompare(b.destination, 'vi');
    return (Date.parse(b.created_at || '') || 0) - (Date.parse(a.created_at || '') || 0);
  });
}
