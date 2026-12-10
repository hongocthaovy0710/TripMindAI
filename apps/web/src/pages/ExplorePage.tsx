import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { discoverDestination, getDiscoveryCatalog } from '../utils/discovery';
import { normalizeDestination } from '../utils/tripSuggestions';
import { places } from '../data/places';
import { destinations } from '../data/destinations';
import { PlaceCard } from '../components/Cards';
import SaveToTripDialog from '../components/SaveToTripDialog';
import type { PlaceCategory, Place } from '../types';
import { useApp } from '../context/AppContext';

const CATEGORIES: { key: PlaceCategory | 'all'; label: string; icon: string }[] = [
  { key: 'all', label: 'Tất cả', icon: '🌟' },
  { key: 'attraction', label: 'Điểm tham quan', icon: '📍' },
  { key: 'restaurant', label: 'Nhà hàng', icon: '🍜' },
  { key: 'cafe', label: 'Quán cafe', icon: '☕' },
  { key: 'hotel', label: 'Lưu trú', icon: '🏨' },
  { key: 'activity', label: 'Hoạt động trải nghiệm', icon: '🎯' },
  { key: 'shopping', label: 'Mua sắm & Chợ', icon: '🛍️' },
];

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const destinationParam = searchParams.get('destination') || searchParams.get('dest');
  const selectedDestination = destinations.find(destination => destination.id === destinationParam);
  const selectedDest = selectedDestination?.id || 'all';
  const categoryParam = searchParams.get('category') || searchParams.get('cat');
  const selectedCategory = CATEGORIES.find(category => category.key === categoryParam)?.key || 'all';
  const searchQuery = searchParams.get('q') || '';
  const [priceFilter, setPriceFilter] = useState<number>(1000000);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedPlaceModal, setSelectedPlaceModal] = useState<Place | null>(null);

  const { rememberPlaces } = useApp();
  const [remotePlaces, setRemotePlaces] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [retry, setRetry] = useState(0);
  const [sourceLabel, setSourceLabel] = useState('');
  const [catalogPlaces, setCatalogPlaces] = useState<Place[]>([]);
  const [visibleCount, setVisibleCount] = useState(24);

  function setSearchQuery(query: string) {
    const next = new URLSearchParams(searchParams);
    if (query) next.set('q', query);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  }

  function resetFilters() {
    setSearchParams({});
    setPriceFilter(1000000);
    setMinRating(0);
    setVisibleCount(24);
  }

  useEffect(() => { let active = true; getDiscoveryCatalog().then(items => {
    if (!active) return;
    const found = items.flatMap(item => item.places);
    setCatalogPlaces(found); rememberPlaces(found);
  }); return () => { active = false; }; }, [rememberPlaces]);
  useEffect(() => {
    const controller = new AbortController();
    const query = searchQuery.trim();
    setRemotePlaces([]);
    setSearchError('');
    setSourceLabel('');
    setVisibleCount(24);
    setSearching(query.length >= 2);
    if (query.length < 2) return () => controller.abort();
    const timer = setTimeout(async () => {
      try {
        const result = await discoverDestination(query, controller.signal);
        if (controller.signal.aborted) return;
        const found = result.places;
        setSourceLabel(result.source + (result.cached ? ' · Dữ liệu đã thu thập' : ' · Tìm trực tuyến'));
        setRemotePlaces(found);
        rememberPlaces(found);
      } catch (error) {
        if (!controller.signal.aborted) setSearchError(error instanceof Error ? error.message : 'Chưa kết nối được tìm kiếm trực tuyến.');
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 650);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [searchQuery, retry, rememberPlaces]);

  const filteredPlaces = useMemo(() => {
    const remoteIds = new Set(remotePlaces.map(place => place.id));
    const destinationName = selectedDestination && normalizeDestination(selectedDestination.name);
    const query = normalizeDestination(searchQuery);
    return [...new Map([...places, ...catalogPlaces, ...remotePlaces].map(place => [place.id, place])).values()].filter((p) => {
      if (destinationName && p.destinationId !== selectedDest && !normalizeDestination(p.location).includes(destinationName)) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (p.rating < minRating) return false;
      if (priceFilter < 1000000 && (p.price > priceFilter || p.priceLabel === 'Chưa có giá')) return false;
      if (query && !remoteIds.has(p.id)) {
        const matchName = normalizeDestination(p.name).includes(query);
        const matchLoc = normalizeDestination(p.location).includes(query);
        const matchTag = p.tags.some((t) => normalizeDestination(t).includes(query));
        if (!matchName && !matchLoc && !matchTag) return false;
      }
      return true;
    });
  }, [selectedDest, selectedDestination, selectedCategory, searchQuery, priceFilter, minRating, remotePlaces, catalogPlaces]);


  return (
    <div className="explore-page">
      {/* Header Banner */}
      <section className="page-header-banner">
        <div className="banner-content">
          <span className="badge-pill">Một thế giới đang chờ bạn 🌏</span>
          <h1>Điểm đến & Hoạt động hấp dẫn</h1>
          <p>Tìm thành phố, địa danh, quán ăn ở Việt Nam và thế giới — từ Wikipedia, Wikimedia Commons và OpenStreetMap.</p>
          
          <div className="header-search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              aria-label="Tìm địa điểm"
              maxLength={160}
              placeholder="Tìm theo tên địa điểm, thành phố, món ăn, hoạt động..."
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
        {/* Sidebar Filters */}
        <aside className="filters-sidebar">
          <div className="filter-card">
            <div className="filter-header">
              <h3>Bộ lọc tìm kiếm</h3>
              <button
                className="btn-text"
                onClick={resetFilters}
              >
                Đặt lại
              </button>
            </div>

            {/* Destination filter */}
            <div className="filter-group">
              <label>Điểm đến (Thành phố)</label>
              <select
                value={selectedDest}
                onChange={(e) => setSearchParams({ destination: e.target.value, category: selectedCategory, q: searchQuery })}
              >
                <option value="all">Tất cả điểm đến</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.province})
                  </option>
                ))}
              </select>
            </div>

            {/* Price filter */}
            <div className="filter-group">
              <div className="filter-label-row">
                <label>Chi phí tối đa</label>
                <span className="filter-val">
                  {priceFilter >= 1000000 ? 'Tất cả giá' : `${priceFilter.toLocaleString('vi-VN')}đ`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1000000"
                step="50000"
                value={priceFilter}
                onChange={(e) => setPriceFilter(Number(e.target.value))}
              />
              <div className="range-hints">
                <span>Miễn phí</span>
                <span>500k</span>
                <span>1 triệu+</span>
              </div>
            </div>

            {/* Rating filter */}
            <div className="filter-group">
              <label>Đánh giá tối thiểu</label>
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
          </div>
        </aside>

        {/* Main Content */}
        <div className="explore-main">
          {searchQuery.trim().length >= 2 && <div className="discovery-notice" role="status" aria-live="polite">
            <strong>{searching ? 'Đang tìm địa điểm trên bản đồ thế giới…' : `Khám phá “${searchQuery.trim()}”`}</strong>
            <p>{searchError || `${sourceLabel || 'Đang truy vấn các nguồn dữ liệu…'}. Giá và đánh giá chưa xác minh; nguồn ảnh được ghi dưới từng địa điểm.`}</p>
            {searchError && <button className="btn-secondary" onClick={() => setRetry(value => value + 1)}>Thử tìm lại</button>}
            <Link className="discovery-plan-link" to="/create-trip" state={{ destination: searchQuery.trim() }}>Lên lịch trình tại đây ↗</Link>
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Nguồn dữ liệu ↗</a>
          </div>}
          {/* Category Tabs */}
          <div className="category-scroll-bar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                className={`cat-tab-btn ${selectedCategory === cat.key ? 'active' : ''}`}
                aria-pressed={selectedCategory === cat.key}
                onClick={() => setSearchParams({ destination: selectedDest, category: cat.key, q: searchQuery })}
              >
                <span className="cat-icon">{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Results summary */}
          <div className="results-header">
            <h2>
              Kết quả ({filteredPlaces.length})
              {selectedDestination && (
                <span className="tag-highlight">
                  tại {selectedDestination.name}
                </span>
              )}
            </h2>
            <span className="sort-hint">Sắp xếp: Phổ biến nhất</span>
          </div>

          {/* Grid */}
          {filteredPlaces.length > 0 ? (
            <div className="places-grid">
              {filteredPlaces.slice(0, visibleCount).map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  onAddToTrip={setSelectedPlaceModal}
                />
              ))}
            </div>
          ) : (
            <div className="empty-results-box">
              <div className="empty-icon">🏖️</div>
              <h3>Không tìm thấy địa điểm phù hợp</h3>
              <p>Hãy thử nới lỏng bộ lọc hoặc tìm kiếm từ khóa khác.</p>
              <button
                className="btn-primary"
                onClick={resetFilters}
              >
                Xem tất cả địa điểm
              </button>
            </div>
          )}
          {filteredPlaces.length > visibleCount && <button className="btn-secondary" onClick={() => setVisibleCount(count => count + 24)}>Xem thêm địa điểm ({filteredPlaces.length - visibleCount}) ↓</button>}
        </div>
      </div>

      {selectedPlaceModal && <SaveToTripDialog item={{ place: selectedPlaceModal }} onClose={() => setSelectedPlaceModal(null)} />}
    </div>
  );
}
