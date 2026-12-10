import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { discoverDestination } from '../utils/discovery';
import { destinations } from '../data/destinations';
import { useApp } from '../context/AppContext';
import type { Trip, Place, DiscoveryResult, TravelStyle } from '../types';
import { addPlaceToDay, resolveDestination } from '../utils/tripSuggestions';
import { buildLocalItinerary } from '../utils/localItinerary';
import { withTripCosts } from '../utils/tripBudget';
import ItineraryPreview from '../components/ItineraryPreview';
import TravelImage from '../components/TravelImage';
import { todayInVietnam } from '../utils/tripDates';

const POPULAR_DESTS = destinations.slice(0, 6);

const PREFERENCE_OPTIONS: { key: TravelStyle; label: string; icon: string }[] = [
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
  const initial = (location.state || {}) as { destination?: string; days?: number; budget?: string; style?: TravelStyle[] };
  const budgetValues: Record<string, number> = { 'under1m': 750000, '1m-3m': 2500000, '3m-5m': 5000000, '5m-10m': 8000000, 'over10m': 15000000 };
  const { addTrip, addNotification, rememberPlaces, travelStyles } = useApp();

  const [destination, setDestination] = useState(initial.destination || 'Đà Nẵng');
  const [dayInput, setDayInput] = useState(String(initial.days || 3));
  const days = Number(dayInput);
  const [budget, setBudget] = useState(budgetValues[initial.budget || ''] || 5000000);
  const [selectedPrefs, setSelectedPrefs] = useState<TravelStyle[]>(initial.style ?? travelStyles);
  const [travelerInput, setTravelerInput] = useState('2');
  const travelers = Number(travelerInput);
  const [startDate, setStartDate] = useState(todayInVietnam);

  const [loading, setLoading] = useState(false);
  const request = useRef<AbortController | null>(null);
  const [generatedTrip, setGeneratedTrip] = useState<Trip | null>(null);
  const [showForm, setShowForm] = useState(true);
  const [generationError, setGenerationError] = useState('');

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    if (!generatedTrip) return;
    if (['multisource', 'openstreetmap'].includes(generatedTrip.generationSource || '') && generatedTrip.resolutionVersion !== 2) {
      setGeneratedTrip(null);
      setShowForm(true);
      setGenerationError('Kết quả cũ chưa được xác minh vị trí. Vui lòng tạo lại lịch trình.');
      return;
    }
    setShowForm(false);
    const frame = requestAnimationFrame(() => document.getElementById('itinerary-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [generatedTrip?.id]);

  function togglePref(p: TravelStyle) {
    setSelectedPrefs((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  }

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    if (request.current) return;
    if (!destination.trim()) {
      addNotification('Vui lòng nhập điểm đến!', 'warning');
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setGenerationError('');

    try {
      const name = destination.trim();
      let discovered: Place[] = [];
      let discovery: DiscoveryResult | undefined;
      try {
        discovery = await discoverDestination(name, controller.signal);
        discovered = discovery.places;
        rememberPlaces(discovered);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (!resolveDestination(name)) {
          setGenerationError(error instanceof Error ? error.message : 'Chưa lấy được địa điểm. Vui lòng thử lại.');
          return;
        }
        addNotification('Đang dùng bộ sưu tập có sẵn vì chưa kết nối được nguồn trực tuyến.', 'info');
      }
      if (!discovered.filter(place => place.category !== 'hotel').length && !resolveDestination(name)) {
        setGenerationError('Chưa tìm thấy điểm tham quan phù hợp. Hãy nhập rõ tên thành phố và quốc gia, ví dụ: Huế, Việt Nam hoặc Kyoto, Japan.');
        return;
      }
      setGeneratedTrip(buildLocalItinerary(name, days, budget, selectedPrefs, travelers, startDate, discovered, discovery));
    } catch {
      if (!controller.signal.aborted) setGenerationError('Đã xảy ra lỗi khi tạo lịch trình. Vui lòng thử lại.');
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }

  function cancelGeneration() {
    request.current?.abort();
    request.current = null;
    setLoading(false);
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
    <div className={`create-trip-page ${generatedTrip ? 'planner-workspace' : 'planner-setup'}`}>
      <div className="page-container planner-layout">
        {/* Form Panel */}
        {generatedTrip && <div className="planner-workspace-toolbar"><div><span className="eyebrow">LỊCH TRÌNH CỦA BẠN</span><strong>{generatedTrip.destination}</strong></div><div className="workspace-toolbar-actions"><button className="btn-secondary" onClick={() => setShowForm(value => !value)}>{showForm ? 'Đóng tùy chỉnh ↑' : 'Tùy chỉnh chuyến đi'}</button><button className="btn-primary" onClick={handleSaveTrip}>Lưu lịch trình ↗</button></div></div>}
        <div className={`planner-form-card ${generatedTrip && !showForm ? 'planner-form-collapsed' : ''}`}>
          <div className="planner-intro"><div><h1>Lên lịch cho chuyến đi</h1><p>Chọn điểm đến, ngày khởi hành và ngân sách để nhận gợi ý theo từng ngày.</p></div><img src="/images/mountain.jpg" alt="Ảnh minh họa hành trình giữa thiên nhiên" /></div>
          <form onSubmit={handleGenerate}>
            {/* Destination Selection */}
            <div className="form-group">
              <label className="group-title" htmlFor="planner-destination">Bạn muốn đi đâu?</label>
              <div className="custom-dest-input-wrap">
                <span className="input-icon">📍</span>
                <input
                  type="text"
                  id="planner-destination"
                  aria-label="Điểm đến" maxLength={160}
                  placeholder="Nhập bất kỳ điểm đến nào: Huế, Hà Giang, Tokyo, Nhật Bản…"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  required
                />
              </div>
              <p className="destination-hint">Tìm địa điểm và ảnh thật từ Wikipedia, Wikimedia Commons và OpenStreetMap. Nhập rõ thành phố, quốc gia để tìm chính xác hơn.</p>
              <span className="destination-suggestions-label">GỢI Ý CHO CHUYẾN ĐI TIẾP THEO</span>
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

            </div>

            {/* Days & Start Date */}
            <div className="form-row">
              <div className="form-col">
                <label className="group-title" htmlFor="planner-days">Số ngày đi (1–30)</label>
                <input id="planner-days" type="number" min="1" max="30" required value={dayInput} onChange={e => setDayInput(e.target.value)} />
                <div className="days-counter-row">
                  {[1, 2, 3, 4, 5, 7].map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`day-btn ${days === d ? 'active' : ''}`}
                      aria-pressed={days === d}
                      onClick={() => setDayInput(String(d))}
                    >
                      {d} ngày
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-col">
                <label className="group-title" htmlFor="planner-start">Ngày khởi hành</label>
                <input
                  id="planner-start"
                  type="date"
                  required
                  max="9999-12-01"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="date-input"
                />
              </div>
            </div>

            {/* Budget */}
            <div className="form-group">
              <div className="budget-header-row">
                <label className="group-title" htmlFor="planner-budget">Tổng ngân sách dự kiến</label>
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
                id="planner-budget"
                type="range"
                min="250000"
                max="25000000"
                step="250000"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="budget-slider"
              />
            </div>

            {/* Travel Preferences */}
            <div className="form-group">
              <p className="group-title">Sở thích du lịch của bạn</p>
              <div className="prefs-grid">
                {PREFERENCE_OPTIONS.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    className={`pref-chip ${selectedPrefs.includes(p.key) ? 'selected' : ''}`}
                    aria-pressed={selectedPrefs.includes(p.key)}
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
              <label className="group-title" htmlFor="planner-travelers">Số người (1–100)</label>
              <input id="planner-travelers" type="number" min="1" max="100" required value={travelerInput} onChange={e => setTravelerInput(e.target.value)} />
              <div className="travelers-row">
                {[
                  { count: 1, label: 'Solo 1 mình' },
                  { count: 2, label: 'Cặp đôi (2 người)' },
                  { count: 4, label: 'Nhóm 4 người' },
                  { count: 6, label: 'Nhóm 6 người' },
                ].map((t) => (
                  <button
                    key={t.count}
                    type="button"
                    className={`traveler-btn ${travelers === t.count ? 'active' : ''}`}
                    aria-pressed={travelers === t.count}
                    onClick={() => setTravelerInput(String(t.count))}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            {generationError && <div className="discovery-notice draft-notice" role="alert"><strong>Chưa thể tạo lịch trình cho {destination}</strong><p>{generationError}</p></div>}
            <button
              type="submit"
              className="btn-generate-ai"
              disabled={loading}
            >
              {loading ? 'Đang tạo lịch trình…' : 'Tạo lịch trình'}
            </button>
          </form>
        </div>

        {/* Loading Animated State */}
        {loading && (
          <div className="ai-loading-overlay">
            <div className="loading-card">
              <div role="status">
                <h3>Đang tìm địa điểm tại {destination.trim()}</h3>
                <p>TripMind sẽ dùng kết quả tìm kiếm để sắp xếp các điểm dừng theo ngày.</p>
              </div>
              <button type="button" className="btn-secondary" onClick={cancelGeneration}>Hủy tìm kiếm</button>
            </div>
          </div>
        )}

        {generatedTrip && !loading && <ItineraryPreview key={generatedTrip.id} trip={generatedTrip}
          onSave={handleSaveTrip} onPriorityChange={updateActivityPriority}
          onVisitedChange={(dayIndex, activityIndex) => setGeneratedTrip(current => current && ({ ...current,
            itinerary: current.itinerary.map((day, di) => di === dayIndex ? { ...day, activities: day.activities.map((activity, ai) => ai === activityIndex ? { ...activity, visited: !activity.visited } : activity) } : day) }))}
          onAddPlace={(place: Place, day: number) => {
            setGeneratedTrip(withTripCosts(addPlaceToDay(generatedTrip, place, day)));
            addNotification('Đã thêm điểm dừng vào lịch trình.', 'success');
          }}
          onSelectHotel={(hotelId: string) => {
            setGeneratedTrip({ ...generatedTrip, hotelId });
            addNotification('Đã lưu lựa chọn lưu trú cho chuyến đi.', 'success');
          }} />}
      </div>
    </div>
  );
}
