import { api } from '../api';
import type { DiscoveryResult } from '../types';
import { normalizeDestination } from './tripSuggestions';
import { validateDiscovery } from './geoValidation';

let bundled: Promise<DiscoveryResult[]> | undefined;
export function getDiscoveryCatalog() {
  bundled ||= fetch('/data/discovery.json', { signal: AbortSignal.timeout(5000) })
    .then(response => {
      if (!response.ok) throw new Error('Không tải được bộ sưu tập địa điểm.');
      return response.json() as Promise<DiscoveryResult[]>;
    })
    .then(items => items.filter(item => item.resolutionVersion === 2 && item.coordinates).map(validateDiscovery))
    .catch(() => {
      bundled = undefined;
      return [];
    });
  return bundled;
}

export async function discoverDestination(query: string, signal?: AbortSignal): Promise<DiscoveryResult> {
  signal?.throwIfAborted();
  const catalog = getDiscoveryCatalog();
  const timeout = AbortSignal.timeout(40000);
  const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
  const matchesQuery = (item: DiscoveryResult) => [item.query, item.destination].some(name => normalizeDestination(name) === normalizeDestination(query));
  try {
    const result = validateDiscovery(await api.searchPlaces(query, requestSignal));
    const snapshot = (await catalog).find(matchesQuery);
    signal?.throwIfAborted();
    if (result.places.length) {
      if (!snapshot) return result;
      return { ...result, places: result.places.map(place => {
        const local = snapshot.places.find(item => item.id === place.id && item.image.startsWith('/images/discovered/') && item.imageCredit?.url === place.imageCredit?.url);
        return local ? { ...place, image: local.image } : place;
      }), coverImage: snapshot.coverImage?.startsWith('/images/discovered/') && snapshot.coverCredit?.url === result.coverCredit?.url ? snapshot.coverImage : result.coverImage };
    }
    return snapshot ? { ...snapshot, cached: true } : result;
  } catch (error) {
    if (signal?.aborted) throw error;
    const cached = (await catalog).find(matchesQuery);
    signal?.throwIfAborted();
    if (cached) return { ...cached, cached: true };
    if (timeout.aborted || (error instanceof Error && error.name === 'TimeoutError')) {
      throw new Error('Dịch vụ tìm địa điểm phản hồi quá lâu. Vui lòng thử lại.');
    }
    if (error instanceof Error && !(error instanceof TypeError) && !(error instanceof SyntaxError)) throw error;
    throw new Error('Không kết nối được dịch vụ tìm địa điểm. Hãy chạy backend bằng .\\start.ps1 rồi thử lại.');
  }
}
