import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TripCard } from '../components/Cards';
import type { TripStatus } from '../types';
import { selectTrips, type TripSort } from '../utils/tripSearch';

export default function TripsPage() {
  const navigate = useNavigate();
  const { savedTrips, deleteTrip, addNotification } = useApp();
  const [filterStatus, setFilterStatus] = useState<TripStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<TripSort>('newest');
  const filteredTrips = selectTrips(savedTrips, query, filterStatus, sort);

  function handleDelete(id: string) {
    if (window.confirm('Bạn có chắc muốn xóa chuyến đi này không?')) {
      deleteTrip(id);
      addNotification('Đã xóa chuyến đi.', 'info');
    }
  }

  return (
    <div className="trips-page">
      <section className="page-header-banner trips-header">
        <div className="banner-content">
          <h1>Chuyến đi của bạn</h1>
          <p>Xem lại lịch trình đã tạo, cập nhật hoạt động và chuẩn bị hành lý cho chuyến đi sắp tới</p>
        </div>
      </section>

      <div className="page-container trips-content">
        <div className="trips-bar">
          <div className="status-tabs">
            {[
              { key: 'all', label: `Tất cả (${savedTrips.length})` },
              { key: 'planning', label: `Đang lên kế hoạch (${savedTrips.filter((t) => t.status === 'planning').length})` },
              { key: 'upcoming', label: `Sắp tới (${savedTrips.filter((t) => t.status === 'upcoming').length})` },
              { key: 'completed', label: `Đã đi (${savedTrips.filter((t) => t.status === 'completed').length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                className={`tab-btn ${filterStatus === tab.key ? 'active' : ''}`}
                aria-pressed={filterStatus === tab.key}
                onClick={() => setFilterStatus(tab.key as TripStatus | 'all')}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Link to="/create-trip" className="btn-primary">
            ➕ Tạo chuyến đi mới
          </Link>
        </div>

        <div className="trip-search-controls">
          <label>
            Tìm theo điểm đến
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ví dụ: da nang" />
          </label>
          <label>
            Sắp xếp
            <select value={sort} onChange={(e) => setSort(e.target.value as TripSort)}>
              <option value="newest">Mới tạo nhất</option>
              <option value="budget-asc">Ngân sách tăng dần</option>
              <option value="destination">Tên điểm đến</option>
            </select>
          </label>
          <p role="status">{filteredTrips.length} / {savedTrips.length} chuyến đi</p>
        </div>

        {filteredTrips.length > 0 ? (
          <div className="trips-grid">
            {filteredTrips.map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                onView={(id) => navigate(`/trips/${id}`)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className="empty-trips-card">
            <div className="empty-icon">🏖️</div>
            <h3>{savedTrips.length ? 'Không có chuyến đi phù hợp' : 'Bạn chưa lưu chuyến đi nào'}</h3>
            <p>{savedTrips.length ? 'Thử đổi từ khóa hoặc trạng thái lọc.' : 'Tạo lịch trình và lưu để xem lại tại đây.'}</p>
            {savedTrips.length > 0 && <button className="btn-secondary" onClick={() => { setQuery(''); setFilterStatus('all'); }}>Xóa bộ lọc</button>}
            <Link to="/create-trip" className="btn-primary-large">
              {savedTrips.length ? 'Tạo chuyến đi mới' : 'Tạo chuyến đi đầu tiên'}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
