import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">🧠✈️ TripMind AI</div>
          <p className="footer-tagline">
            AI Travel Planning Copilot — Lên kế hoạch chuyến đi thông minh hơn.
          </p>
        </div>

        <div className="footer-links">
          <div className="footer-col">
            <h4>Khám phá</h4>
            <Link to="/explore">Điểm đến</Link>
            <Link to="/hotels">Khách sạn</Link>
            <Link to="/restaurants">Ẩm thực</Link>
            <Link to="/transport">Di chuyển</Link>
          </div>
          <div className="footer-col">
            <h4>Chuyến đi</h4>
            <Link to="/create-trip">Tạo lịch trình</Link>
            <Link to="/trips">Chuyến đi đã lưu</Link>
            <Link to="/favorites">Địa điểm yêu thích</Link>
          </div>
          <div className="footer-col">
            <h4>TripMind AI</h4>
            <Link to="/profile">Hồ sơ & sở thích</Link>
            <Link to="/photo-credits">Nguồn ảnh</Link>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 TripMind AI · Hồ Ngọc Thảo Vy · AI Product Development</span>
      </div>
    </footer>
  );
}
