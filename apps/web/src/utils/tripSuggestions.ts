import { destinations } from '../data/destinations.ts';
import { places } from '../data/places.ts';
import { hotels } from '../data/hotels.ts';
import { categoryImages } from '../data/media.ts';
import type { Activity, Place, Trip } from '../types/index.ts';

export function normalizeDestination(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

export function resolveDestination(name: string, id?: string) {
  const query = normalizeDestination(name);
  // Old local trips may carry an unrelated fallback destinationId; the visible name wins.
  if (!query && id) return destinations.find(destination => destination.id === id);
  const aliases: Record<string, string[]> = {
    hcmc: ['saigon', 'tphcm', 'hochiminh', 'tphochiminh'], sapa: ['sapa'],
  };
  return destinations.find(destination =>
    [normalizeDestination(destination.name), destination.id, ...(aliases[destination.id] || [])].includes(query)
  );
}

export function tripSuggestions(trip: Pick<Trip, 'destination' | 'destinationId' | 'budget' | 'days' | 'travelers' | 'suggestedPlaces'>) {
  const destination = resolveDestination(trip.destination, trip.destinationId);
  const localPlaces = trip.suggestedPlaces?.length ? trip.suggestedPlaces : destination ? places.filter(place => place.destinationId === destination.id) : [];
  const nightlyTarget = trip.budget * 0.35 / Math.max(1, trip.days - 1) / Math.max(1, Math.ceil((trip.travelers || 1) / 2));
  return {
    destination,
    hotels: destination ? hotels.filter(hotel => hotel.destinationId === destination.id)
      .sort((a, b) => Number(a.pricePerNight > nightlyTarget) - Number(b.pricePerNight > nightlyTarget) || a.pricePerNight - b.pricePerNight) : [],
    food: localPlaces.filter(place => ['restaurant', 'cafe', 'shopping'].includes(place.category)),
    experiences: localPlaces.filter(place => ['attraction', 'activity'].includes(place.category)),
  };
}

export function mapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function activityImage(activity: Activity, destination: string): string {
  const place = places.find(place => place.id === activity.placeId || (
    place.destinationId === resolveDestination(destination)?.id && normalizeDestination(place.name) === normalizeDestination(activity.name)
  ));
  if (place) return place.image;
  if (activity.image && !activity.image.startsWith('https://images.unsplash.com/')) return activity.image;
  const name = activity.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();
  if (/cafe|ca phe/.test(name)) return categoryImages.cafe;
  if (/(^|\s)(an|am thuc|bun|pho|lau|banh)(\s|$)/.test(name)) return categoryImages.restaurant;
  if (/(^|\s)(cho|mua sam)(\s|$)/.test(name)) return categoryImages.shopping;
  return activity.category ? categoryImages[activity.category] : resolveDestination(destination)?.image || '/images/fallback.svg';
}

export function placeToActivity(place: Place, time = '15:00'): Activity {
  return { id: crypto.randomUUID(), placeId: place.id, name: place.name, location: place.location,
    cost: place.price, priceUnknown: place.priceLabel === 'Chưa có giá', priority: 'medium', category: place.category, image: place.image,
    imageCredit: place.imageCredit, sourceUrl: place.sourceUrl, time };
}

export function addPlaceToDay(trip: Trip, place: Place, dayNumber: number): Trip {
  const day = trip.itinerary.find(item => item.day === dayNumber);
  if (!day || day.activities.some(activity => activity.placeId === place.id || normalizeDestination(activity.name) === normalizeDestination(place.name))) return trip;
  const activities = [...day.activities, placeToActivity(place)];
  activities.sort((a, b) => (a.time || '\uffff').localeCompare(b.time || '\uffff'));
  return { ...trip, itinerary: trip.itinerary.map(item => item === day ? { ...day, activities } : item) };
}
