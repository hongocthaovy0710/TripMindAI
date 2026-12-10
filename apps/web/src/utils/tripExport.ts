import type { Trip } from '../types/index.ts';
import { dateAfter } from './tripDates.ts';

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
          visited: activity.visited,
          priceUnknown: activity.priceUnknown,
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
  downloadFile(serializeTrip(trip), tripExportFilename(trip.destination), 'application/json;charset=utf-8');
}

export function serializeTripCalendar(trip: Trip, exportedAt = new Date()): string | undefined {
  const start = dateAfter(trip.startDate, 0);
  const end = dateAfter(trip.endDate || trip.startDate, trip.endDate ? 1 : trip.days);
  if (!start || !end || end <= start) return;

  const escapeText = (value: string) => value.replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n').replace(/[,;]/g, '\\$&');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TripMind AI//Lich khoi hanh//VI',
    'BEGIN:VEVENT', `UID:${escapeText(trip.id)}@tripmind.local`,
    `DTSTAMP:${exportedAt.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${start.replace(/-/g, '')}`,
    `DTEND;VALUE=DATE:${end.replace(/-/g, '')}`,
    `SUMMARY:${escapeText(`Chuyến đi ${trip.destination}`)}`,
    `LOCATION:${escapeText(trip.destination)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  const encoder = new TextEncoder();
  return lines.map(line => {
    let folded = '';
    let length = 0;
    for (const character of line) {
      const bytes = encoder.encode(character).length;
      if (length + bytes > 75) {
        folded += '\r\n ';
        length = 1;
      }
      folded += character;
      length += bytes;
    }
    return folded;
  }).join('\r\n') + '\r\n';
}

export function downloadTripCalendar(trip: Trip): void {
  const calendar = serializeTripCalendar(trip);
  if (calendar) downloadFile(calendar, tripExportFilename(trip.destination).replace(/\.json$/, '.ics'), 'text/calendar;charset=utf-8');
}

function downloadFile(content: string, filename: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
