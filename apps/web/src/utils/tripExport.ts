import type { Trip } from '../types/index.ts';

export function serializeTrip(trip: Trip, exportedAt = new Date().toISOString()): string {
  // Only travel information is exported; never include account or session data.
  return JSON.stringify({
    schemaVersion: 1,
    exportedAt,
    trip: {
      destination: trip.destination,
      days: trip.days,
      startDate: trip.startDate,
      endDate: trip.endDate,
      travelers: trip.travelers,
      status: trip.status,
      budget: trip.budget,
      estimated_cost: trip.estimated_cost,
      preferences: trip.preferences,
      itinerary: trip.itinerary.map((day) => ({
        day: day.day,
        date: day.date,
        activities: day.activities.map((activity) => ({
          name: activity.name,
          time: activity.time,
          location: activity.location,
          cost: activity.cost,
          priority: activity.priority,
          notes: activity.notes,
        })),
      })),
      packingChecklist: trip.packingChecklist?.map(({ text, done }) => ({ text, done })),
      notes: trip.notes,
    },
  }, null, 2);
}

export function tripExportFilename(destination: string): string {
  const slug = destination.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return `tripmind-${slug || 'lich-trinh'}.json`;
}

export function downloadTrip(trip: Trip): void {
  const url = URL.createObjectURL(new Blob([serializeTrip(trip)], { type: 'application/json;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = tripExportFilename(trip.destination);
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
