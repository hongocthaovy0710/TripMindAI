import type { Activity } from '../types';
import { useApp } from '../context/AppContext';
import { activityImage, normalizeDestination } from '../utils/tripSuggestions';

export default function ActivityActions({ activity, destination, onVisited }: {
  activity: Activity; destination: string; onVisited: () => void;
}) {
  const { isFavorite, toggleFavorite, rememberPlaces } = useApp();
  const id = activity.placeId || `activity-${normalizeDestination(`${destination} ${activity.name} ${activity.location || ''}`)}`;
  const favorite = isFavorite(id);
  return <div className="activity-personal-actions">
    <button type="button" className={favorite ? 'place-save is-saved' : 'place-save'} aria-pressed={favorite}
      aria-label={`${favorite ? 'Bỏ lưu' : 'Lưu yêu thích'} ${activity.name}`} onClick={() => {
        if (!favorite) rememberPlaces([{ id, destinationId: '', name: activity.name, category: activity.category || 'attraction',
          description: activity.notes || `Điểm dừng trong chuyến đi ${destination}.`, image: activityImage(activity, destination),
          rating: 0, reviewCount: 0, price: activity.cost, priceLabel: activity.priceUnknown ? 'Chưa có giá' : undefined,
          location: activity.location || destination, tags: ['Từ lịch trình'], imageCredit: activity.imageCredit, sourceUrl: activity.sourceUrl }]);
        toggleFavorite(id);
      }}>{favorite ? '♥ Đã yêu thích' : '♡ Lưu địa điểm'}</button>
    <label className={`visited-toggle ${activity.visited ? 'is-visited' : ''}`}><input type="checkbox" checked={!!activity.visited} onChange={onVisited} />{activity.visited ? 'Đã ghé thăm' : 'Đánh dấu đã đi'}</label>
  </div>;
}
