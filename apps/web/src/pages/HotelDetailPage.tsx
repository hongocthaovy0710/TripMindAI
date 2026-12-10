import TravelImage from '../components/TravelImage';
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { hotels } from '../data/hotels';
import { useApp } from '../context/AppContext';
import SaveToTripDialog from '../components/SaveToTripDialog';
import { mapsUrl } from '../utils/tripSuggestions';

export default function HotelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite, addNotification } = useApp();

  const hotel = hotels.find((h) => h.id === id);
  const [nights, setNights] = useState(2);
  const [showStayDialog, setShowStayDialog] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!hotel) {
    return (
      <div className="page-container empty-state-container">
        <h2>Không tìm thấy khách sạn</h2>
        <p>Khách sạn này không tồn tại hoặc đã ngừng phục vụ.</p>
        <button className="btn-primary" onClick={() => navigate('/hotels')}>
          Quay lại danh sách khách sạn
        </button>
      </div>
    );
  }

  const fav = isFavorite(hotel.id);
  const totalCost = hotel.pricePerNight * nights;

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      addNotification('Chưa sao chép được. Bạn có thể sao chép từ thanh địa chỉ.', 'warning');
    }
  }

  return (
    <div className="hotel-detail-page">
      <div className="page-container breadcrumb-row">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <Link to="/hotels">Khách sạn</Link>
        <span>/</span>
        <span className="current">{hotel.name}</span>
      </div>

      <div className="page-container detail-layout">
        <div className="detail-media-gallery">
          <div className="main-image-wrap">
            <TravelImage
              src={hotel.image}
              alt={hotel.name}
              className="main-img"
            />
          </div>
          {hotel.images && hotel.images.length > 1 && (
            <div className="thumbnails-grid">
              {hotel.images.map((img, idx) => (
                <TravelImage key={idx} src={img} alt="" className="thumb-img" />
              ))}
            </div>
          )}

          <div className="hotel-extra-info">
            <h3>Tiện nghi có sẵn</h3>
            <div className="amenities-grid">
              {hotel.amenities.map((a) => (
                <div key={a} className="amenity-item">
                  <span className="icon">✓</span>
                  <span>{a}</span>
                </div>
              ))}
            </div>

            <h3>Chính sách nhận & trả phòng</h3>
            <ul className="policies-list">
              <li>⏰ Nhận phòng từ <strong>14:00</strong></li>
              <li>⏰ Trả phòng trước <strong>12:00</strong></li>
              <li>🚭 Không hút thuốc trong phòng ngủ</li>
              <li>🐾 Hỗ trợ gửi hành lý trước giờ check-in</li>
            </ul>
          </div>
        </div>

        {/* Sidebar Booking Card */}
        <div className="detail-info-card">
          <div className="detail-header-meta">
            <span className="cat-pill">🏨 {hotel.type.toUpperCase()}</span>
            <div className="action-buttons-group">
              <button
                className={`icon-btn ${fav ? 'active' : ''}`}
                onClick={() => toggleFavorite(hotel.id)}
              >
                {fav ? '❤️ Đã lưu' : '🤍 Lưu'}
              </button>
              <button className="icon-btn" onClick={handleShare}>
                {copied ? '✅ Đã chép' : '🔗 Chia sẻ'}
              </button>
            </div>
          </div>

          <h1 className="detail-title">{hotel.name}</h1>
          <div className="detail-rating-row">
            {hotel.rating > 0 && <span className="stars">⭐ {hotel.rating}</span>}
            {hotel.reviewCount > 0 && <span className="reviews">({hotel.reviewCount.toLocaleString()} đánh giá)</span>}
            <span className="dot">•</span>
            <span className="location">📍 {hotel.location}</span>
          </div>

          <div className="detail-price-box">
            <div className="price-item">
              <span className="label">Giá mỗi đêm</span>
              <span className="price-amount">{hotel.pricePerNight.toLocaleString('vi-VN')} VNĐ</span>
            </div>
          </div>

          <p className="detail-desc-text">{hotel.description}</p>

          <div className="booking-widget-box">
            <h3>Tính chi phí lưu trú</h3>
            <label className="form-col">Số đêm nghỉ
              <input type="number" min="1" max="365" value={nights || ''} onChange={event => setNights(Number(event.target.value))} />
            </label>
            <div className="price-summary-breakdown">
              <div className="line total">
                <span>Dự kiến cho một phòng</span>
                <strong className="text-primary">{Number.isInteger(nights) && nights > 0 && nights <= 365 ? `${totalCost.toLocaleString('vi-VN')} ₫` : '—'}</strong>
              </div>
            </div>
            <p className="sub-text">Giá tham khảo theo đêm. Hãy kiểm tra giá và phòng trống với nơi lưu trú.</p>
            <div className="detail-stay-actions">
              <button type="button" className="btn-primary" onClick={() => setShowStayDialog(true)}>Lưu vào chuyến đi</button>
              <a className="btn-secondary" href={mapsUrl(`${hotel.name} ${hotel.location}`)} target="_blank" rel="noopener noreferrer">Tìm trên bản đồ ↗</a>
            </div>
          </div>
        </div>
      </div>
      {showStayDialog && <SaveToTripDialog item={{ hotel }} onClose={() => setShowStayDialog(false)} />}
    </div>
  );
}
