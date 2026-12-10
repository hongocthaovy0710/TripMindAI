import type { Activity, DayPlan, Trip, Place, DiscoveryResult } from '../types/index.ts';
import { places } from '../data/places.ts';
import { resolveDestination } from './tripSuggestions.ts';
import { withTripCosts } from './tripBudget.ts';
import { itineraryPlaces } from './geoValidation.ts';

export function buildLocalItinerary(destination: string, days: number, budget: number, preferences: string[], travelers: number, startDate: string, discovered: Place[] = [], discovery?: DiscoveryResult): Trip {
  const match = resolveDestination(destination);
  const verified = itineraryPlaces(discovered, discovery);
  const localPlaces = verified.length ? verified.filter(place => place.category !== 'hotel') : match ? places.filter(place => place.destinationId === match.id) : [];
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
      const pool = themed.length ? themed : (slot === 1 || slot === 3 ? [] : candidates);
      const place = pool.find(place => !seen.has(place.id));
      if (!place) return { id: crypto.randomUUID(), name: genericNames[slot], time, location: destination,
        cost: 0, priceUnknown: true, notes: 'Gợi ý khung hoạt động, chưa xác minh địa điểm.', priority: 'medium', category: slot % 2 ? 'restaurant' : 'attraction' };
      seen.add(place.id); usedToday.add(place.id);
      return { id: crypto.randomUUID(), placeId: place.id, name: place.name, time, location: place.location,
        cost: place.price, priceUnknown: place.priceLabel === 'Chưa có giá', priority: slot === 0 ? 'high' : 'medium', category: place.category, image: place.image,
        imageCredit: place.imageCredit, sourceUrl: place.sourceUrl };
    });
    return { day: index + 1, activities };
  });
  return withTripCosts({ id: crypto.randomUUID(), destination, destinationId: match?.id,
    coverImage: discovery?.coverImage || discovered.find(place => place.imageCredit)?.image || match?.image || '/images/fallback.svg', days, budget, estimated_cost: 0, preferences,
    coverCredit: discovery?.coverCredit, suggestedPlaces: verified, sourceLabel: discovery?.source,
    destinationCoordinates: discovery?.coordinates, resolutionVersion: discovery?.resolutionVersion,
    travelers, startDate, status: 'planning', itinerary, generationSource: discovered.length ? (discovered.some(place => place.dataSource === 'Wikipedia' || place.dataSource === 'Wikivoyage') ? 'multisource' : 'openstreetmap') : match ? 'catalog' : 'draft', created_at: new Date().toISOString() });
}
