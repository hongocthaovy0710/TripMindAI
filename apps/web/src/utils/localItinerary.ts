import type { Activity, DayPlan, Trip } from '../types/index.ts';
import { places } from '../data/places.ts';
import { resolveDestination } from './tripSuggestions.ts';
import { withTripCosts } from './tripBudget.ts';

export function buildLocalItinerary(destination: string, days: number, budget: number, preferences: string[], travelers: number, startDate: string): Trip {
  const match = resolveDestination(destination);
  const localPlaces = match ? places.filter(place => place.destinationId === match.id) : [];
  const times = ['08:30', '11:30', '15:00', '19:00'];
  const genericNames = ['Dạo quanh trung tâm', 'Thưởng thức ẩm thực địa phương', 'Khám phá khu vực điểm đến', 'Cà phê và thư giãn buổi tối'];
  const seen = new Set<string>();
  const itinerary: DayPlan[] = Array.from({ length: days }, (_, index) => {
    const usedToday = new Set<string>();
    const activities: Activity[] = times.map((time, slot) => {
      const categories = slot === 0 ? ['attraction', 'activity'] : slot === 1 ? ['restaurant']
        : slot === 2 ? (preferences.includes('culture') ? ['attraction', 'shopping'] : ['attraction', 'activity', 'cafe']) : ['shopping', 'cafe', 'restaurant'];
      const candidates = localPlaces.filter(place => !usedToday.has(place.id));
      const themed = candidates.filter(place => categories.includes(place.category));
      const pool = themed.length ? themed : candidates;
      const place = pool.find(place => !seen.has(place.id)) || pool[(index + slot) % Math.max(1, pool.length)];
      if (!place) return { id: crypto.randomUUID(), name: genericNames[slot], time, location: destination,
        cost: slot % 2 ? 60000 : 0, priority: 'medium', category: slot % 2 ? 'restaurant' : 'attraction' };
      seen.add(place.id); usedToday.add(place.id);
      return { id: crypto.randomUUID(), placeId: place.id, name: place.name, time, location: place.location,
        cost: place.price, priority: slot === 0 ? 'high' : 'medium', category: place.category, image: place.image };
    });
    return { day: index + 1, activities };
  });
  return withTripCosts({ id: crypto.randomUUID(), destination, destinationId: match?.id,
    coverImage: match?.image || '/images/fallback.svg', days, budget, estimated_cost: 0, preferences,
    travelers, startDate, status: 'planning', itinerary, created_at: new Date().toISOString() });
}
