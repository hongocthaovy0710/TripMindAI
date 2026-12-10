import { useState } from 'react';
import { transportOptions } from '../data/transport';

interface RouteEstimate {
  from: string;
  to: string;
  flightTime: string;
  flightPrice: string;
  trainTime: string;
  trainPrice: string;
  busTime: string;
  busPrice: string;
}

const POPULAR_ROUTES: RouteEstimate[] = [
  {
    from: 'Hà Nội',
    to: 'Đà Nẵng',
    flightTime: '1h20m',
    flightPrice: '850.000đ - 1.800.000đ',
    trainTime: '16h',
    trainPrice: '450.000đ - 950.000đ',
    busTime: '14h',
    busPrice: '350.000đ - 550.000đ',
  },
  {
    from: 'TP. Hồ Chí Minh',
    to: 'Đà Lạt',
    flightTime: '55m',
    flightPrice: '700.000đ - 1.400.000đ',
    trainTime: 'N/A',
    trainPrice: 'N/A',
    busTime: '7h (Xe giường nằm)',
    busPrice: '280.000đ - 450.000đ',
  },
  {
    from: 'Hà Nội',
    to: 'Sa Pa (Lào Cai)',
    flightTime: 'N/A',
    flightPrice: 'N/A',
    trainTime: '8h (Tàu đêm)',
    trainPrice: '380.000đ - 750.000đ',
    busTime: '5h30m (Limousine)',
    busPrice: '250.000đ - 400.000đ',
  },
  {
    from: 'TP. Hồ Chí Minh',
    to: 'Phú Quốc',
    flightTime: '1h',
    flightPrice: '890.000đ - 1.900.000đ',
    trainTime: 'N/A',
    trainPrice: 'N/A',
    busTime: '8h (kèm phà)',
    busPrice: '420.000đ',
  },
];

export default function TransportPage() {
  const [selectedRoute, setSelectedRoute] = useState<RouteEstimate>(POPULAR_ROUTES[0]);
  function searchTickets(type: string) {
    const query = encodeURIComponent(`vé ${type} ${selectedRoute.from} đi ${selectedRoute.to}`);
    return `https://www.google.com/search?q=${query}`;
  }

  return (
    <div className="transport-page">
      <section className="page-header-banner transport-header">
        <div className="banner-content">
          <span className="badge-pill">Di chuyển thông minh 🚗✈️</span>
          <h1>So sánh phương tiện di chuyển</h1>
          <p>Tham khảo chi phí và thời gian trên các tuyến phổ biến, rồi tìm vé từ nhà cung cấp.</p>
        </div>
      </section>

      <div className="page-container transport-content">
        {/* Route selector & comparison */}
        <div className="route-comparison-card">
          <h2>Tuyến đường phổ biến</h2>
          <p className="sub-text">Giá và thời gian ở đây là ước tính. Kiểm tra thông tin theo ngày khởi hành với nhà cung cấp.</p>
          <div className="route-tabs">
            {POPULAR_ROUTES.map((r, idx) => (
              <button
                key={idx}
                className={`route-tab ${selectedRoute.from === r.from && selectedRoute.to === r.to ? 'active' : ''}`}
                onClick={() => setSelectedRoute(r)}
              >
                {r.from} ➔ {r.to}
              </button>
            ))}
          </div>

          <div className="comparison-cards-grid">
            <div className="comp-card">
              <div className="comp-badge">✈️ Máy bay</div>
              <div className="comp-time">Thời gian: <strong>{selectedRoute.flightTime}</strong></div>
              <div className="comp-price">{selectedRoute.flightPrice}</div>
              <p>Nhanh chóng, tiết kiệm thời gian, nhiều hãng bay</p>
              {selectedRoute.flightPrice === 'N/A' ? <span className="sub-text">Chưa có ước tính</span>
                : <a className="btn-primary-sm" href={searchTickets('máy bay')} target="_blank" rel="noopener noreferrer">Tìm vé máy bay ↗</a>}
            </div>

            <div className="comp-card">
              <div className="comp-badge">🚆 Tàu hỏa</div>
              <div className="comp-time">Thời gian: <strong>{selectedRoute.trainTime}</strong></div>
              <div className="comp-price">{selectedRoute.trainPrice}</div>
              <p>Ngắm phong cảnh, an toàn, có toa giường nằm tiện nghi</p>
              {selectedRoute.trainPrice === 'N/A' ? <span className="sub-text">Chưa có ước tính</span>
                : <a className="btn-primary-sm" href={searchTickets('tàu hỏa')} target="_blank" rel="noopener noreferrer">Tìm vé tàu hỏa ↗</a>}
            </div>

            <div className="comp-card">
              <div className="comp-badge">🚌 Xe khách / Limousine</div>
              <div className="comp-time">Thời gian: <strong>{selectedRoute.busTime}</strong></div>
              <div className="comp-price">{selectedRoute.busPrice}</div>
              <p>Tiết kiệm nhất, đón trả tận nơi, nhiều khung giờ khởi hành</p>
              <a className="btn-primary-sm" href={searchTickets('xe khách')} target="_blank" rel="noopener noreferrer">Tìm vé xe khách ↗</a>
            </div>
          </div>
        </div>

        {/* All transport types grid */}
        <h2 className="section-title">Các phương tiện di chuyển nội thành & khám phá</h2>
        <div className="transport-grid">
          {transportOptions.map((opt) => (
            <div key={opt.id} className="transport-card">
              <div className="opt-icon">{opt.icon}</div>
              <div className="opt-body">
                <h3>{opt.label}</h3>
                <p className="opt-desc">{opt.description}</p>
                <div className="opt-meta">
                  <span className="price-tag">💰 {opt.estimatedPrice}</span>
                  {opt.duration && <span className="time-tag">⏱ {opt.duration}</span>}
                </div>
                {opt.providers && (
                  <div className="providers-list">
                    <span className="lbl">Nhà cung cấp tham khảo</span>
                    {opt.providers.map((p) => (
                      <span key={p} className="p-tag">{p}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
