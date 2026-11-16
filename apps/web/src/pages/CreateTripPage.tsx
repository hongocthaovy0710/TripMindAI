import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { destinations } from '../data/destinations';
import { useApp } from '../context/AppContext';
import type { Trip, Place } from '../types';
import { addPlaceToDay, resolveDestination } from '../utils/tripSuggestions';
import { buildLocalItinerary } from '../utils/localItinerary';
import { withTripCosts } from '../utils/tripBudget';
import ItineraryPreview from '../components/ItineraryPreview';
import TravelImage from '../components/TravelImage';

const POPULAR_DESTS = destinations.slice(0, 6);

const PREFERENCE_OPTIONS = [
  { key: 'chill', label: 'Nghỉ dưỡng & Chill', icon: '🏖️' },
  { key: 'food', label: 'Ẩm thực & Cà phê', icon: '🍜' },
  { key: 'nature', label: 'Thiên nhiên hùng vĩ', icon: '🌲' },
  { key: 'culture', label: 'Văn hóa & Lịch sử', icon: '🏛️' },
  { key: 'photography', label: 'Check-in sống ảo', icon: '📸' },
  { key: 'adventure', label: 'Mạo hiểm & Trekking', icon: '🧗' },
];

const BUDGET_PRESETS = [
  { label: 'Tiết kiệm (2.5M)', value: 2500000 },
  { label: 'Cân bằng (5M)', value: 5000000 },
  { label: 'Thoải mái (8M)', value: 8000000 },
  { label: 'Cao cấp (15M)', value: 15000000 },
];

export default function CreateTripPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initial = (location.state || {}) as { destination?: string; days?: number; budget?: string };
  const budgetValues: Record<string, number> = { 'under1m': 1000000, '1m-3m': 2500000, '3m-5m': 5000000, '5m-10m': 8000000, 'over10m': 15000000 };
  const { addTrip, addNotification } = useApp();

  const [destination, setDestination] = useState(initial.destination || 'Đà Nẵng');
  const [days, setDays] = useState(initial.days || 3);
  const [budget, setBudget] = useState(budgetValues[initial.budget || ''] || 5000000);
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>(['chill', 'food']);
  const [travelers, setTravelers] = useState(2);
  const [startDate, setStartDate] = useState(() => new Date().toLocaleDateString('en-CA'));

  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [generatedTrip, setGeneratedTrip] = useState<Trip | null>(null);
  const [showForm, setShowForm] = useState(true);

  useEffect(() => {
    if (!generatedTrip) return;
    setShowForm(false);
    const frame = requestAnimationFrame(() => document.getElementById('itinerary-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [generatedTrip?.id]);

  function togglePref(p: string) {
    setSelectedPrefs((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  }

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    if (!destination.trim()) {
      addNotification('Vui lòng nhập điểm đến!', 'warning');
      return;
    }

    setLoading(true);
    setLoadingStep(1);

    const stepTimer1 = setTimeout(() => setLoadingStep(2), 700);
    const stepTimer2 = setTimeout(() => setLoadingStep(3), 1400);

    try {
      // Try backend API first
      const res = await api.generate(destination, days, budget, selectedPrefs);
      const trip: Trip = {
        id: crypto.randomUUID(),
        destination: res.destination || destination.trim(),
        destinationId: resolveDestination(destination)?.id,
        days: res.days || days,
        budget: res.budget || budget,
        estimated_cost: res.estimated_cost ?? 0,
        within_budget: res.within_budget ?? true,
        preferences: selectedPrefs,
        status: 'planning',
        startDate,
        travelers,
        coverImage: resolveDestination(destination)?.image || '/images/fallback.svg',
        itinerary: res.itinerary.map((d) => ({
          day: d.day,
          activities: d.activities.map((a) => ({
            id: a.id || crypto.randomUUID(),
            name: a.name,
            time: a.time || '09:00',
            location: a.location || destination,
            cost: a.cost || 0,
            priority: (a.priority as 'high' | 'medium' | 'low') || 'medium',
          })),
        })),
        budgetBreakdown: {
          hotel: Math.round(budget * 0.35),
          food: Math.round(budget * 0.25),
          transport: Math.round(budget * 0.15),
          activities: Math.round(budget * 0.20),
          shopping: 0,
          other: Math.round(budget * 0.05),
        },
        created_at: new Date().toISOString(),
      };
      setGeneratedTrip(withTripCosts(trip));
    } catch {
      // Fallback with rich data generator
      const fallback = buildLocalItinerary(destination.trim(), days, budget, selectedPrefs, travelers, startDate);
      setGeneratedTrip(fallback);
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      setLoading(false);
      setLoadingStep(0);
    }
  }

  function handleSaveTrip() {
    if (!generatedTrip) return;
    addTrip(generatedTrip);
    navigate(`/trips/${generatedTrip.id}`);
  }

  function updateActivityPriority(dayIdx: number, actIdx: number, priority: 'high' | 'medium' | 'low') {
    if (!generatedTrip) return;
    const updated = { ...generatedTrip };
    const it = [...updated.itinerary];
    const day = { ...it[dayIdx] };
    const acts = [...day.activities];
    acts[actIdx] = { ...acts[actIdx], priority };
    day.activities = acts;
    it[dayIdx] = day;
    updated.itinerary = it;
    setGeneratedTrip(updated);
  }

  return (
    <div className="create-trip-page">
      <section className="page-header-banner planner-header">
        <div className="banner-content">
          <span className="badge-pill">AI Itinerary Generator 🧠✈️</span>
          <h1>Lên kế hoạch du lịch thông minh cùng AI</h1>
          <p>Chỉ cần chọn điểm đến, số ngày và ngân sách — AI sẽ tạo lịch trình hoàn chỉnh từ A đến Z!</p>
        </div>
      </section>

      <div className="page-container planner-layout">
        {/* Form Panel */}
        {generatedTrip && <div className="planner-adjust-bar"><span>?i?m ??n kh?c? M?t k? ho?ch m?i?</span><button className="btn-secondary" onClick={() => setShowForm(value => !value)}>{showForm ? 'Thu g?n t?y ch?nh ?' : 'T?y ch?nh & t?o l?i ?'}</button></div>}
        <div className={`planner-form-card ${generatedTrip && !showForm ? 'planner-form-collapsed' : ''}`}>
          <form onSubmit={handleGenerate}>
            {/* Destination Selection */}
            <div className="form-group">
              <label className="group-title">1. Bạn muốn đi đâu?</label>
              <div className="dest-chips-grid">
                {POPULAR_DESTS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className={`dest-chip-btn ${destination === d.name ? 'active' : ''}`}
                    onClick={() => setDestination(d.name)}
                  >
                    <TravelImage src={d.image} alt={d.name} className="dest-chip-img" />
                    <span>{d.name}</span>
                  </button>
                ))}
              </div>
              <div className="custom-dest-input-wrap">
                <span className="input-icon">📍</span>
                <input
                  type="text"
                  placeholder="Hoặc nhập địa điểm khác (ví dụ: Phú Yên, Côn Đảo...)"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Days & Start Date */}
            <div className="form-row">
              <div className="form-col">
                <label className="group-title">2. Số ngày đi</label>
                <div className="days-counter-row">
                  {[1, 2, 3, 4, 5, 7].map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`day-btn ${days === d ? 'active' : ''}`}
                      onClick={() => setDays(d)}
                    >
                      {d} ngày
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-col">
                <label className="group-title">Ngày khởi hành</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="date-input"
                />
              </div>
            </div>

            {/* Budget */}
            <div className="form-group">
              <div className="budget-header-row">
                <label className="group-title">3. Tổng ngân sách dự kiến</label>
                <span className="budget-amount-highlight">{budget.toLocaleString('vi-VN')} VNĐ</span>
              </div>
              <div className="budget-presets-row">
                {BUDGET_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    className={`preset-btn ${budget === p.value ? 'active' : ''}`}
                    onClick={() => setBudget(p.value)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <input
                type="range"
                min="1000000"
                max="25000000"
                step="500000"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="budget-slider"
              />
            </div>

            {/* Travel Preferences */}
            <div className="form-group">
              <label className="group-title">4. Sở thích du lịch của bạn</label>
              <div className="prefs-grid">
                {PREFERENCE_OPTIONS.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    className={`pref-chip ${selectedPrefs.includes(p.key) ? 'selected' : ''}`}
                    onClick={() => togglePref(p.key)}
                  >
                    <span>{p.icon}</span>
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Travelers */}
            <div className="form-group">
              <label className="group-title">5. Số lượng thành viên</label>
              <div className="travelers-row">
                {[
                  { count: 1, label: 'Solo 1 mình' },
                  { count: 2, label: 'Cặp đôi (2 người)' },
                  { count: 4, label: 'Nhóm bạn (3-4 người)' },
                  { count: 6, label: 'Gia đình đông (5+ người)' },
                ].map((t) => (
                  <button
                    key={t.count}
                    type="button"
                    className={`traveler-btn ${travelers === t.count ? 'active' : ''}`}
                    onClick={() => setTravelers(t.count)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn-generate-ai"
              disabled={loading}
            >
              {loading ? 'AI đang lên kế hoạch...' : '✨ Tạo lịch trình với TripMind AI'}
            </button>
          </form>
        </div>

        {/* Loading Animated State */}
        {loading && (
          <div className="ai-loading-overlay">
            <div className="loading-card">
              <div className="ai-spinner">🧠✈️</div>
              <h3>TripMind AI đang làm việc...</h3>
              <ul className="loading-steps">
                <li className={loadingStep >= 1 ? 'done' : ''}>
                  {loadingStep >= 1 ? '✓' : '○'} Phân tích sở thích & tối ưu ngân sách {budget.toLocaleString('vi-VN')}đ...
                </li>
                <li className={loadingStep >= 2 ? 'done' : ''}>
                  {loadingStep >= 2 ? '✓' : '○'} Chọn lọc địa điểm & quán ăn ngon nhất tại {destination}...
                </li>
                <li className={loadingStep >= 3 ? 'done' : ''}>
                  {loadingStep >= 3 ? '✓' : '○'} Lên timeline chi tiết cho {days} ngày khám phá...
                </li>
              </ul>
            </div>
          </div>
        )}

        {generatedTrip && !loading && <ItineraryPreview key={generatedTrip.id} trip={generatedTrip}
          onSave={handleSaveTrip} onPriorityChange={updateActivityPriority}
          onAddPlace={(place: Place, day: number) => {
            setGeneratedTrip(withTripCosts(addPlaceToDay(generatedTrip, place, day)));
            addNotification('?? th?m ?i?m d?ng v?o l?ch tr?nh.', 'success');
          }}
          onSelectHotel={(hotelId: string) => {
            setGeneratedTrip({ ...generatedTrip, hotelId });
            addNotification('?? l?u l?a ch?n l?u tr? cho chuy?n ?i.', 'success');
          }} />}
      </div>
    </div>
  );
}
