import type { DiscoveryResult, Place } from '../types/index.ts';

type Coordinates = { lat: number; lng: number };
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const rad = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function validateDiscovery(result: DiscoveryResult): DiscoveryResult {
  if (result.resolutionVersion !== 2 || !result.coordinates) {
    throw new Error('Dữ liệu điểm đến cũ chưa xác minh vị trí. Vui lòng tìm lại khi backend đang chạy.');
  }
  return { ...result, places: result.places.filter(place => !place.coordinates || distanceKm(result.coordinates!, place.coordinates) <= 80) };
}

export function itineraryPlaces(discovered: Place[], discovery?: DiscoveryResult): Place[] {
  if (!discovery) return discovered;
  return validateDiscovery({ ...discovery, places: discovered }).places;
}
