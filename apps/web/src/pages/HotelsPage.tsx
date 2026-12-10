import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { hotels } from '../data/hotels';
import { destinations } from '../data/destinations';
import { HotelCard } from '../components/Cards';
import type { AccommodationType, Hotel } from '../types';
import SaveToTripDialog from '../components/SaveToTripDialog';

export default function HotelsPage() {
  const [searchParams] = useSearchParams();
  const [selectedDest, setSelectedDest] = useState<string>(searchParams.get('destination') || 'all');
  const [selectedType, setSelectedType] = useState<AccommodationType | 'all'>('all');
  const [priceMax, setPriceMax] = useState<number>(6000000);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedAmenity, setSelectedAmenity] = useState<string>('all');
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  const allAmenities = useMemo(() => {
    const set = new Set<string>();
    hotels.forEach((h) => h.amenities.forEach((a) => set.add(a)));
    return Array.from(set);
  }, []);

  const filteredHotels = useMemo(() => {
    return hotels.filter((h) => {
      if (selectedDest !== 'all' && h.destinationId !== selectedDest) return false;
      if (selectedType !== 'all' && h.type !== selectedType) return false;
      if (h.pricePerNight > priceMax) return false;
      if (h.rating < minRating) return false;
      if (selectedAmenity !== 'all' && !h.amenities.includes(selectedAmenity)) return false;
      return true;
    });
  }, [selectedDest, selectedType, priceMax, minRating, selectedAmenity]);


  return (
    <div className="hotels-page">
      {/* Header Banner */}
      <section className="page-header-banner hotels-header">
        <div className="banner-content">
          <span className="badge-pill">Lưu trú & Nghỉ dưỡng 🏨</span>
          <h1>Khách sạn & Homestay được yêu thích nhất</h1>
          <p>Lọc theo điểm đến, giá tham khảo và tiện nghi. Lưu nơi bạn cân nhắc vào chuyến đi.</p>
        </div>
      </section>

      <div className="page-container explore-layout">
        {/* Sidebar Filters */}
        <aside className="filters-sidebar">
          <div className="filter-card">
            <div className="filter-header">
              <h3>Bộ lọc lưu trú</h3>
              <button
                className="btn-text"
                onClick={() => {
                  setSelectedDest('all');
                  setSelectedType('all');
                  setPriceMax(6000000);
                  setMinRating(0);
                  setSelectedAmenity('all');
                }}
              >
                Đặt lại
              </button>
            </div>

            {/* Destination */}
            <div className="filter-group">
              <label>Điểm đến</label>
              <select value={selectedDest} onChange={(e) => setSelectedDest(e.target.value)}>
                <option value="all">Tất cả điểm đến</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            {/* Price Max */}
            <div className="filter-group">
              <div className="filter-label-row">
                <label>Giá mỗi đêm (Tối đa)</label>
                <span className="filter-val">{priceMax.toLocaleString('vi-VN')}đ</span>
              </div>
              <input
                type="range"
                min="300000"
                max="6000000"
                step="200000"
                value={priceMax}
                onChange={(e) => setPriceMax(Number(e.target.value))}
              />
            </div>

            {/* Rating */}
            <div className="filter-group">
              <label>Đánh giá sao</label>
              <div className="rating-pills">
                {[0, 4.0, 4.5, 4.8].map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`pill-btn ${minRating === r ? 'active' : ''}`}
                    onClick={() => setMinRating(r)}
                  >
                    {r === 0 ? 'Tất cả' : `⭐ ${r}+`}
                  </button>
                ))}
              </div>
            </div>

            {/* Amenities */}
            <div className="filter-group">
              <label>Tiện nghi nổi bật</label>
              <select value={selectedAmenity} onChange={(e) => setSelectedAmenity(e.target.value)}>
                <option value="all">Tất cả tiện nghi</option>
                {allAmenities.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>
        </aside>

        {/* Main List */}
        <div className="explore-main">
          {/* Type filters */}
          <div className="category-scroll-bar">
            {[
              { key: 'all', label: 'Tất cả', icon: '🏡' },
              { key: 'hotel', label: 'Khách sạn', icon: '🏨' },
              { key: 'homestay', label: 'Homestay', icon: '🏠' },
              { key: 'villa', label: 'Biệt thự / Villa', icon: '🏰' },
              { key: 'hostel', label: 'Hostel giá rẻ', icon: '🛏️' },
            ].map((t) => (
              <button
                key={t.key}
                className={`cat-tab-btn ${selectedType === t.key ? 'active' : ''}`}
                onClick={() => setSelectedType(t.key as AccommodationType | 'all')}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <div className="results-header">
            <h2>Tìm thấy {filteredHotels.length} địa điểm lưu trú</h2>
            <span className="sort-hint">Cam kết giá tốt & AI đề xuất</span>
          </div>

          {filteredHotels.length > 0 ? (
            <div className="places-grid">
              {filteredHotels.map((h) => (
                <HotelCard
                  key={h.id}
                  hotel={h}
                  onAddToTrip={setSelectedHotel}
                />
              ))}
            </div>
          ) : (
            <div className="empty-results-box">
              <div className="empty-icon">🏨</div>
              <h3>Không có phòng nào phù hợp với bộ lọc</h3>
              <p>Vui lòng nâng mức giá tối đa hoặc chọn điểm đến khác.</p>
            </div>
          )}
        </div>
      </div>

      {selectedHotel && <SaveToTripDialog item={{ hotel: selectedHotel }} onClose={() => setSelectedHotel(null)} />}
    </div>
  );
}
