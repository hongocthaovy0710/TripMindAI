import { api } from '../api';
import type { DiscoveryResult } from '../types';
import { normalizeDestination } from './tripSuggestions';
import { validateDiscovery } from './geoValidation';

let bundled: Promise<DiscoveryResult[]> | undefined;
export function getDiscoveryCatalog() {
  bundled ||= fetch('/data/discovery.json').then(response => response.ok ? response.json() as Promise<DiscoveryResult[]> : [])
    .then(items => items.filter(item => item.resolutionVersion === 2 && item.coordinates).map(validateDiscovery)).catch(() => []);
  return bundled;
}

export async function discoverDestination(query: string, signal?: AbortSignal): Promise<DiscoveryResult> {
  const catalog = getDiscoveryCatalog();
  const matchesQuery = (item: DiscoveryResult) => [item.query, item.destination].some(name => normalizeDestination(name) === normalizeDestination(query));
  try {
    const result = validateDiscovery(await api.searchPlaces(query, signal));
    if (result.places.length) {
      const snapshot = (await catalog).find(matchesQuery);
      if (!snapshot) return result;
      return { ...result, places: result.places.map(place => {
        const local = snapshot.places.find(item => item.id === place.id && item.image.startsWith('/images/discovered/') && item.imageCredit?.url === place.imageCredit?.url);
        return local ? { ...place, image: local.image } : place;
      }), coverImage: snapshot.coverImage?.startsWith('/images/discovered/') && snapshot.coverCredit?.url === result.coverCredit?.url ? snapshot.coverImage : result.coverImage };
    }
    const cached = (await catalog).find(matchesQuery);
    return cached ? { ...cached, cached: true } : result;
  } catch (error) {
    if (signal?.aborted) throw error;
    const cached = (await catalog).find(matchesQuery);
    if (cached) return { ...cached, cached: true };
    if (error instanceof Error && !(error instanceof TypeError) && !(error instanceof SyntaxError)) throw error;
    throw new Error('Không kết nối được dịch vụ tìm địa điểm. Hãy chạy backend bằng .\\start.ps1 rồi thử lại.');
  }
}
