import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { discoverDestination, getDiscoveryCatalog } from '../utils/discovery';
import { normalizeDestination } from '../utils/tripSuggestions';
import { places } from '../data/places';
import { destinations } from '../data/destinations';
import { PlaceCard } from '../components/Cards';
import type { PlaceCategory, Place } from '../types';
import { useApp } from '../context/AppContext';

const CATEGORIES: { key: PlaceCategory | 'all'; label: string; icon: string }[] = [
  { key: 'all', label: 'Tất cả', icon: '🌟' },
  { key: 'attraction', label: 'Điểm tham quan', icon: '📍' },
  { key: 'restaurant', label: 'Nhà hàng', icon: '🍜' },
  { key: 'cafe', label: 'Quán cafe', icon: '☕' },
  { key: 'activity', label: 'Hoạt động trải nghiệm', icon: '🎯' },
  { key: 'shopping', label: 'Mua sắm & Chợ', icon: '🛍️' },
];

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDest = searchParams.get('destination') || searchParams.get('dest') || 'all';
  const initialCat = ((searchParams.get('category') || searchParams.get('cat')) as PlaceCategory) || 'all';

  const [selectedDest, setSelectedDest] = useState<string>(initialDest);
  const [selectedCategory, setSelectedCategory] = useState<PlaceCategory | 'all'>(initialCat);
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.get('q') || '');
  const [priceFilter, setPriceFilter] = useState<number>(1000000);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedPlaceModal, setSelectedPlaceModal] = useState<Place | null>(null);

  const { savedTrips, updateTrip, addNotification, rememberPlaces } = useApp();
  const [remotePlaces, setRemotePlaces] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [retry, setRetry] = useState(0);
  const [sourceLabel, setSourceLabel] = useState('');
  const [catalogPlaces, setCatalogPlaces] = useState<Place[]>([]);
  const [visibleCount, setVisibleCount] = useState(24);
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
        const result = await discoverDestination(query, AbortSignal.any([controller.signal, AbortSignal.timeout(40000)]));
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
    return [...new Map([...places, ...catalogPlaces, ...remotePlaces].map(place => [place.id, place])).values()].filter((p) => {
      if (selectedDest !== 'all' && p.destinationId !== selectedDest && !remoteIds.has(p.id)) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (p.rating < minRating) return false;
      if (p.price > priceFilter && priceFilter < 1000000) return false;
      if (searchQuery.trim() && !remoteIds.has(p.id)) {
        const q = normalizeDestination(searchQuery);
        const matchName = normalizeDestination(p.name).includes(q);
        const matchLoc = normalizeDestination(p.location).includes(q);
        const matchTag = p.tags.some((t) => normalizeDestination(t).includes(q));
        if (!matchName && !matchLoc && !matchTag) return false;
      }
      return true;
    });
  }, [selectedDest, selectedCategory, searchQuery, priceFilter, minRating, remotePlaces, catalogPlaces]);

  function handleAddToTrip(place: Place) {
    if (savedTrips.length === 0) {
      addNotification('Bạn chưa có chuyến đi nào. Hãy tạo chuyến đi mới trước nhé!', 'warning');
      return;
    }
    setSelectedPlaceModal(place);
  }

  function confirmAddToTrip(tripId: string) {
    if (!selectedPlaceModal) return;
    const target = savedTrips.find((t) => t.id === tripId);
    if (!target) return;

    const newActivity = {
      id: crypto.randomUUID(),
      name: selectedPlaceModal.name,
      location: selectedPlaceModal.location,
      cost: selectedPlaceModal.price,
      priority: 'medium' as const,
      category: selectedPlaceModal.category,
      image: selectedPlaceModal.image,
      imageCredit: selectedPlaceModal.imageCredit,
      sourceUrl: selectedPlaceModal.sourceUrl,
      priceUnknown: selectedPlaceModal.priceLabel === 'Chưa có giá',
      placeId: selectedPlaceModal.id,
      time: '09:00',
    };

    const updatedItinerary = [...target.itinerary];
    if (updatedItinerary.length === 0) {
      updatedItinerary.push({ day: 1, activities: [newActivity] });
    } else {
      updatedItinerary[0] = {
        ...updatedItinerary[0],
        activities: [...updatedItinerary[0].activities, newActivity],
      };
    }

    updateTrip({
      ...target,
      itinerary: updatedItinerary,
      estimated_cost: target.estimated_cost + selectedPlaceModal.price,
    });

    addNotification(`Đã thêm "${selectedPlaceModal.name}" vào chuyến đi ${target.destination}!`, 'success');
    setSelectedPlaceModal(null);
  }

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
              placeholder="Tìm theo tên địa điểm, thành phố, món ăn, hoạt động..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="clear-btn" onClick={() => setSearchQuery('')}>✕</button>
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
                onClick={() => {
                  setSelectedDest('all');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setPriceFilter(1000000);
                  setMinRating(0);
                }}
              >
                Đặt lại
              </button>
            </div>

            {/* Destination filter */}
            <div className="filter-group">
              <label>Điểm đến (Thành phố)</label>
              <select
                value={selectedDest}
                onChange={(e) => {
                  setSelectedDest(e.target.value);
                  setSearchParams({ destination: e.target.value, category: selectedCategory });
                }}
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
        <main className="explore-main">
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
                onClick={() => {
                  setSelectedCategory(cat.key);
                  setSearchParams({ destination: selectedDest, category: cat.key });
                }}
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
              {selectedDest !== 'all' && (
                <span className="tag-highlight">
                  tại {destinations.find((d) => d.id === selectedDest)?.name}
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
                  onAddToTrip={handleAddToTrip}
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
                onClick={() => {
                  setSelectedDest('all');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setPriceFilter(1000000);
                  setMinRating(0);
                }}
              >
                Xem tất cả địa điểm
              </button>
            </div>
          )}
          {filteredPlaces.length > visibleCount && <button className="btn-secondary" onClick={() => setVisibleCount(count => count + 24)}>Xem thêm địa điểm ({filteredPlaces.length - visibleCount}) ↓</button>}
        </main>
      </div>

      {/* Add To Trip Modal */}
      {selectedPlaceModal && (
        <div className="modal-overlay" onClick={() => setSelectedPlaceModal(null)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Thêm vào chuyến đi của bạn</h3>
              <button className="close-btn" onClick={() => setSelectedPlaceModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p>Chọn chuyến đi bạn muốn thêm <strong>{selectedPlaceModal.name}</strong>:</p>
              <div className="trip-select-list">
                {savedTrips.map((trip) => (
                  <button
                    key={trip.id}
                    className="trip-select-item"
                    onClick={() => confirmAddToTrip(trip.id)}
                  >
                    <div>
                      <strong>{trip.destination}</strong>
                      <span className="sub-text">({trip.days} ngày · {trip.status})</span>
                    </div>
                    <span className="arrow">➕</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
