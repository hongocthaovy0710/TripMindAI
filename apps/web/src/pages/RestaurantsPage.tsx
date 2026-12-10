import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { places } from '../data/places';
import { destinations } from '../data/destinations';
import { PlaceCard } from '../components/Cards';
import SaveToTripDialog from '../components/SaveToTripDialog';
import type { Place } from '../types';
import { normalizeDestination } from '../utils/tripSuggestions';

export default function RestaurantsPage() {
  const [searchParams] = useSearchParams();
  const [selectedDest, setSelectedDest] = useState<string>(searchParams.get('destination') || 'all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

  const foodPlaces = useMemo(() => {
    return places.filter((p) => p.category === 'restaurant' || p.category === 'cafe');
  }, []);

  const filteredPlaces = useMemo(() => {
    return foodPlaces.filter((p) => {
      if (selectedDest !== 'all' && p.destinationId !== selectedDest) return false;
      if (selectedType === 'cafe' && p.category !== 'cafe') return false;
      if (selectedType === 'restaurant' && p.category !== 'restaurant') return false;
      if (searchQuery.trim()) {
        const q = normalizeDestination(searchQuery);
        const mName = normalizeDestination(p.name).includes(q);
        const mLoc = normalizeDestination(p.location).includes(q);
        const mTag = p.tags.some((t) => normalizeDestination(t).includes(q));
        if (!mName && !mLoc && !mTag) return false;
      }
      return true;
    });
  }, [foodPlaces, selectedDest, selectedType, searchQuery]);

  return (
    <div className="restaurants-page">
      <section className="page-header-banner food-header">
        <div className="banner-content">
          <span className="badge-pill">Bản đồ ẩm thực 🍜</span>
          <h1>Tinh hoa ẩm thực & Quán cafe tuyệt đẹp</h1>
          <p>Thưởng thức những món ngon đặc sản 3 miền và khám phá những quán cafe có view sống ảo cực đỉnh</p>

          <div className="header-search-box">
            <span className="search-icon">🍜</span>
            <input
              type="search"
              aria-label="Tìm quán ăn hoặc quán cà phê"
              placeholder="Tìm món ngon: Bánh căn, Mì Quảng, Cafe trứng, Hải sản..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="clear-btn" aria-label="Xóa từ khóa" onClick={() => setSearchQuery('')}>✕</button>
            )}
          </div>
        </div>
      </section>

      <div className="page-container explore-layout">
        <aside className="filters-sidebar">
          <div className="filter-card">
            <div className="filter-header">
              <h3>Bộ lọc ẩm thực</h3>
              <button
                className="btn-text"
                onClick={() => {
                  setSelectedDest('all');
                  setSelectedType('all');
                  setSearchQuery('');
                }}
              >
                Đặt lại
              </button>
            </div>

            <div className="filter-group">
              <label>Điểm đến</label>
              <select value={selectedDest} onChange={(e) => setSelectedDest(e.target.value)}>
                <option value="all">Tất cả điểm đến</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Loại hình</label>
              <div className="rating-pills">
                {[
                  { key: 'all', label: 'Tất cả' },
                  { key: 'restaurant', label: '🍜 Nhà hàng' },
                  { key: 'cafe', label: '☕ Quán Cafe' },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`pill-btn ${selectedType === item.key ? 'active' : ''}`}
                    onClick={() => setSelectedType(item.key)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <div className="explore-main">
          <div className="results-header">
            <h2>Tìm thấy {filteredPlaces.length} quán ăn & đồ uống</h2>
          </div>

          {filteredPlaces.length > 0 ? (
            <div className="places-grid">
              {filteredPlaces.map((p) => (
                <PlaceCard
                  key={p.id}
                  place={p}
                  onAddToTrip={setSelectedPlace}
                />
              ))}
            </div>
          ) : (
            <div className="empty-results-box">
              <div className="empty-icon">🍽️</div>
              <h3>Không tìm thấy quán phù hợp</h3>
              <p>Hãy thử tìm với từ khóa ẩm thực khác nhé.</p>
            </div>
          )}
        </div>
      </div>
      {selectedPlace && <SaveToTripDialog item={{ place: selectedPlace }} onClose={() => setSelectedPlace(null)} />}
    </div>
  );
}
