import TravelImage from '../components/TravelImage';
import DiscoveredDestinations from '../components/DiscoveredDestinations';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { destinations } from '../data/destinations';
import { places } from '../data/places';
import { useApp } from '../context/AppContext';
import { PlaceCard } from '../components/Cards';
import type { TravelStyle } from '../types';

const CATEGORIES = [
  { id: 'all', label: '🌟 Tất cả', tag: 'all' },
  { id: 'nature', label: '🌿 Thiên nhiên', tag: 'thiên nhiên' },
  { id: 'food', label: '🍜 Ẩm thực', tag: 'ẩm thực' },
  { id: 'culture', label: '🏛 Văn hóa', tag: 'văn hóa' },
  { id: 'beach', label: '🏖 Biển', tag: 'biển' },
  { id: 'cafe', label: '☕ Cà phê', tag: 'cà phê' },
  { id: 'shopping', label: '🛍 Mua sắm', tag: 'mua sắm' },
  { id: 'checkin', label: '📸 Check-in', tag: 'check-in' },
];

const QUICK_STYLES: { key: TravelStyle; label: string }[] = [
  { key: 'nature', label: 'Thiên nhiên' }, { key: 'food', label: 'Ẩm thực' },
  { key: 'culture', label: 'Văn hóa' }, { key: 'chill', label: 'Nghỉ dưỡng' },
  { key: 'photography', label: 'Check-in' }, { key: 'adventure', label: 'Phiêu lưu' },
];

export default function HomePage() {
  const { savedTrips, travelStyles } = useApp();
  const navigate = useNavigate();
  const [selectedCat, setSelectedCat] = useState('all');
  const [searchQ, setSearchQ] = useState('');
  const [destination, setDestination] = useState('Đà Lạt');
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState('3m-5m');
  const [style, setStyle] = useState<TravelStyle[]>(travelStyles);
  const latestTrip = savedTrips[0];

  const filteredDests =
    selectedCat === 'all'
      ? destinations
      : destinations.filter((d) =>
          d.tags.some((t) => t === CATEGORIES.find((c) => c.id === selectedCat)?.tag)
        );

  const featuredPlaces = places.slice(0, 6);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const query = searchQ.trim();
    navigate(query ? `/explore?q=${encodeURIComponent(query)}` : '/explore');
  }

  function handleCreateTrip(e: FormEvent) {
    e.preventDefault();
    if (!destination.trim()) return;
    navigate('/create-trip', { state: { destination: destination.trim(), days, budget, style } });
  }

  const toggleStyle = (s: TravelStyle) =>
    setStyle((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  return (
    <div className="home-page">
      {/* ── HERO ── */}
      <section className="hero home-hero">
        <div className="hero-bg" aria-hidden="true" />
        <div className="hero-content">
          <h1 className="hero-title">Bạn muốn<br />đi đâu tiếp theo?</h1>
          <p className="hero-sub">
            Tìm điểm đến, lên lịch từng ngày và chuẩn bị cho chuyến đi cùng TripMind AI.
          </p>
          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="search"
              aria-label="Tìm điểm đến hoặc địa danh"
              maxLength={160}
              placeholder="Thử Đà Lạt, Hội An hoặc Kyoto"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
            />
            <button type="submit">Tìm kiếm <span aria-hidden="true">↗</span></button>
          </form>
          <div className="hero-ctas">
            <Link className="cta-primary" to="/create-trip">Lên lịch chuyến đi <span aria-hidden="true">→</span></Link>
            {latestTrip && <Link className="cta-secondary" to={`/trips/${latestTrip.id}`}>Mở chuyến gần đây</Link>}
          </div>
        </div>
        <Link to="/explore?destination=sapa" className="home-hero-location">⌖ Sa Pa, Lào Cai <span aria-hidden="true">↗</span></Link>
      </section>

      <nav className="home-shortcuts" aria-label="Lối tắt du lịch">
        <Link to="/explore"><span aria-hidden="true">⌖</span>Điểm đến</Link>
        <Link to="/hotels"><span aria-hidden="true">⌂</span>Lưu trú</Link>
        <Link to="/restaurants"><span aria-hidden="true">♨</span>Ăn uống</Link>
        <Link to="/transport"><span aria-hidden="true">↗</span>Di chuyển</Link>
        <Link to="/favorites"><span aria-hidden="true">♡</span>Đã lưu</Link>
      </nav>
      {/* ── FEATURED DESTINATIONS ── */}
      <section className="section">
        <div className="section-header">
          <h2>Điểm đến nổi bật</h2>
          <button className="see-all" onClick={() => navigate('/explore')}>Xem tất cả →</button>
        </div>

        {/* Category filter */}
        <div className="category-chips">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              className={`chip ${selectedCat === c.id ? 'on' : ''}`}
              aria-pressed={selectedCat === c.id}
              onClick={() => setSelectedCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        {filteredDests.length === 0 && <p className="home-filter-empty">Chưa có điểm đến nổi bật cho chủ đề này. <Link to="/explore">Xem toàn bộ địa điểm →</Link></p>}
        <div className="dest-grid">
          {filteredDests.slice(0, 6).map((dest) => (
            <Link
              key={dest.id}
              className="dest-card"
              to={`/explore?destination=${dest.id}`}
            >
              <div className="dest-card-img-wrap">
                <TravelImage
                  src={dest.image}
                  alt={dest.name}
                  loading="lazy"
                />
                <div className="dest-card-overlay">
                  <span className="dest-rating">⭐ {dest.rating}</span>
                </div>
              </div>
              <div className="dest-card-info">
                <h3>{dest.name}</h3>
                <p className="dest-province">{dest.province}</p>
                <p className="dest-desc">{dest.description.slice(0, 70)}…</p>
                <div className="dest-meta">
                  <span>{dest.placesCount} địa điểm</span>
                  <span className="explore-btn">Khám phá →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <DiscoveredDestinations />

      {/* ── AI PLANNER ── */}
      <section className="ai-planner-section">
        <div className="ai-planner-inner">
          <div className="ai-planner-text">
            <h2>Lên lịch nhanh</h2>
            <p>Chọn điểm đến, số ngày và sở thích. Bạn có thể điều chỉnh thêm ở bước tiếp theo.</p>
          </div>
          <form className="ai-planner-form" onSubmit={handleCreateTrip}>
            <div className="form-group">
              <label htmlFor="quick-destination">Điểm đến</label>
              <input
                id="quick-destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Đà Lạt, Hà Nội, Phú Quốc..."
                maxLength={160}
                required
              />
            </div>
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="quick-days">Số ngày</label>
                <input id="quick-days" type="number" min={1} max={30} value={days || ''} onChange={(e) => setDays(+e.target.value)} required />
              </div>
              <div className="form-group">
                <label htmlFor="quick-budget">Ngân sách</label>
                <select id="quick-budget" value={budget} onChange={(e) => setBudget(e.target.value)}>
                  <option value="under1m">Dưới 1 triệu</option>
                  <option value="1m-3m">1 – 3 triệu</option>
                  <option value="3m-5m">3 – 5 triệu</option>
                  <option value="5m-10m">5 – 10 triệu</option>
                  <option value="over10m">Trên 10 triệu</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <span>Phong cách</span>
              <div className="style-chips">
                {QUICK_STYLES.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    className={`chip ${style.includes(key) ? 'on' : ''}`}
                    aria-pressed={style.includes(key)}
                    onClick={() => toggleStyle(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" className="btn-generate">
              Tiếp tục lên lịch →
            </button>
          </form>
        </div>
      </section>

      {/* ── POPULAR PLACES ── */}
      <section className="section">
        <div className="section-header">
          <h2>Gợi ý địa điểm</h2>
          <button className="see-all" onClick={() => navigate('/explore')}>Xem tất cả →</button>
        </div>
        <div className="cards-grid">
          {featuredPlaces.map((p) => (
            <PlaceCard key={p.id} place={p} />
          ))}
        </div>
      </section>

    </div>
  );
}
