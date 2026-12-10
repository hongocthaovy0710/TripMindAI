import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import type { TravelStyle } from '../types';
import { normalizeDestination } from '../utils/tripSuggestions';

const STYLE_OPTIONS: { id: TravelStyle; label: string }[] = [
  { id: 'chill', label: '🏖️ Thư giãn & Nghỉ dưỡng' },
  { id: 'food', label: '🍜 Ẩm thực địa phương' },
  { id: 'nature', label: '🌲 Thiên nhiên & Núi rừng' },
  { id: 'culture', label: '🏛️ Lịch sử & Văn hóa' },
  { id: 'photography', label: '📸 Check-in & Chụp ảnh' },
  { id: 'adventure', label: '🧗 Phiêu lưu & Trekking' },
];

export default function ProfilePage() {
  const { user, logout, updateName } = useAuth();
  const { savedTrips, favorites, addNotification, travelStyles, toggleTravelStyle } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || 'Nhà Thám Hiểm');
  const [editing, setEditing] = useState(false);
  const visitedCount = new Set(savedTrips.filter(trip => trip.status === 'completed' ||
    trip.itinerary.some(day => day.activities.some(activity => activity.visited)))
    .map(trip => normalizeDestination(trip.destination))).size;

  function handleSaveName(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    updateName(name.trim());
    setEditing(false);
    addNotification('Đã cập nhật thông tin thành công!', 'success');
  }

  function handleLogout() {
    logout();
    addNotification('Đã đăng xuất khỏi tài khoản.', 'info');
    navigate('/');
  }

  return (
    <div className="profile-page">
      <section className="page-header-banner profile-header">
        <div className="banner-content">
          <span className="badge-pill">Hồ sơ cá nhân 👤</span>
          <h1>Chào mừng trở lại, {user?.name || 'Bạn'}!</h1>
          <p>Quản lý tài khoản, lịch sử chuyến đi và cá nhân hóa trải nghiệm cùng TripMind AI</p>
        </div>
      </section>

      <div className="page-container profile-layout">
        {/* Left card: User summary */}
        <div className="profile-card user-summary-card">
          <div className="avatar-large">
            {user?.name ? user.name[0].toUpperCase() : '👤'}
          </div>
          {user && editing ? (
            <form onSubmit={handleSaveName} className="edit-name-form">
              <input
                type="text"
                aria-label="Tên hiển thị"
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <div className="edit-actions">
                <button type="submit" className="btn-sm primary">Lưu</button>
                <button type="button" className="btn-sm" onClick={() => setEditing(false)}>Hủy</button>
              </div>
            </form>
          ) : (
            <>
              <h2>{user?.name || 'Người dùng TripMind'}</h2>
              {user && <><p className="user-email">{user.email}</p>
              <button className="btn-text-sm" onClick={() => { setName(user.name); setEditing(true); }}>
                ✏️ Chỉnh sửa tên
              </button></>}
            </>
          )}

          <div className="profile-stats-grid">
            <div className="p-stat">
              <span className="p-num">{savedTrips.length}</span>
              <span className="p-lbl">Chuyến đi</span>
            </div>
            <div className="p-stat">
              <span className="p-num">{favorites.length}</span>
              <span className="p-lbl">Đã lưu</span>
            </div>
            <div className="p-stat">
              <span className="p-num">{visitedCount}</span>
              <span className="p-lbl">Điểm đến đã đi</span>
            </div>
          </div>

          <div className="profile-actions-bottom">
            <button className="btn-secondary full-width" onClick={() => navigate('/trips')}>
              Xem tất cả chuyến đi
            </button>
            {user ? <button className="btn-danger-outline full-width" onClick={handleLogout}>
              Đăng xuất
            </button> : <Link to="/login" className="btn-primary full-width">Đăng nhập</Link>}
          </div>
        </div>

        {/* Right card: Travel Persona & Preferences */}
        <div className="profile-card travel-preferences-card">
          <h3>Gu du lịch của bạn 🎒</h3>
          <p className="sub-desc">Các lựa chọn được lưu trên trình duyệt này và chọn sẵn khi bạn tạo lịch trình mới.</p>

          <div className="prefs-options-list">
            {STYLE_OPTIONS.map((item) => (
              <label key={item.id} className="pref-checkbox-item">
                <input
                  type="checkbox"
                  checked={travelStyles.includes(item.id)}
                  onChange={() => toggleTravelStyle(item.id)}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
