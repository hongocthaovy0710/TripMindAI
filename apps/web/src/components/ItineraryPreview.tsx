import { useState } from 'react';
import type { Place, Priority, Trip } from '../types';
import { activityImage, mapsUrl, resolveDestination } from '../utils/tripSuggestions';
import TravelImage from './TravelImage';
import TripSuggestions from './TripSuggestions';
import ActivityActions from './ActivityActions';
import PhotoCredit from './PhotoCredit';
import { Link } from 'react-router-dom';

interface Props {
  trip: Trip;
  onSave: () => void;
  onPriorityChange: (dayIndex: number, activityIndex: number, priority: Priority) => void;
  onAddPlace: (place: Place, day: number) => void;
  onSelectHotel: (id: string) => void;
  onVisitedChange?: (dayIndex: number, activityIndex: number) => void;
}

export default function ItineraryPreview({ trip, onSave, onPriorityChange, onAddPlace, onSelectHotel, onVisitedChange }: Props) {
  const [activeDay, setActiveDay] = useState(trip.itinerary[0]?.day || 1);
  const dayIndex = trip.itinerary.findIndex(day => day.day === activeDay);
  const day = trip.itinerary[dayIndex];
  const activityCount = trip.itinerary.reduce((count, day) => count + day.activities.length, 0);
  const startDate = trip.startDate ? new Date(`${trip.startDate}T12:00:00`).toLocaleDateString('vi-VN') : 'Linh hoạt';

  return <section className="itinerary-result" id="itinerary-result" aria-label="Lịch trình được tạo">
    <div className="itinerary-cover">
      <TravelImage src={trip.coverCredit ? trip.coverImage : resolveDestination(trip.destination, trip.destinationId)?.image || trip.coverImage} alt={`Khám phá ${trip.destination}`} loading="eager" />
      <div className="itinerary-cover-shade" />
      <div className="itinerary-cover-content"><span className="cover-kicker">YOUR NEXT LITTLE ADVENTURE</span><h2>Hẹn bạn ở<br />{trip.destination}.</h2>
        <div className="cover-pills"><span>◷ {trip.days} ngày khám phá</span><span>♧ {trip.travelers || 1} người đồng hành</span><span>↗ {startDate}</span></div>
      </div><span className="cover-signature">TripMind <b>AI</b></span>
    </div>
    <PhotoCredit credit={trip.coverCredit} />
    <div className="result-planning-grid">
      <div className="result-day-panel">
        <div className="result-section-heading"><div><span className="eyebrow">ĐI CHẬM LẠI, TRẢI NGHIỆM NHIỀU HƠN</span><h2>Lịch trình từng ngày</h2></div><span className="outline-chip">{trip.days} ngày · {activityCount} điểm dừng</span></div>
        <div className="result-day-tabs" aria-label="Chọn ngày xem lịch trình">
          {trip.itinerary.map(item => <button key={item.day} aria-pressed={activeDay === item.day} className={activeDay === item.day ? 'active' : ''} onClick={() => setActiveDay(item.day)}>
            <span>NGÀY {String(item.day).padStart(2, '0')}</span><small>{item.activities.length} trải nghiệm</small>
          </button>)}
        </div>
        {day && <div className="visual-timeline">
          <div className="day-cost-caption"><span>Một ngày đáng nhớ tại {trip.destination}</span><strong>{day.activities.length} điểm dừng</strong></div>
          {day.activities.map((activity, index) => <article className={`visual-activity ${activity.visited ? 'activity-visited' : ''}`} key={activity.id || index}>
            <div className="visual-time"><strong>{activity.time || 'Linh hoạt'}</strong><span /></div>
            <div className="visual-activity-card"><TravelImage src={activityImage(activity, trip.destination)} alt={`Ảnh minh họa ${activity.name}`} className="visual-activity-photo" />
              <div className="visual-activity-info"><div className="activity-title-row"><span className="activity-order">ĐIỂM DỪNG {String(index + 1).padStart(2, '0')}</span></div>
                <h3>{activity.name}</h3><p>⌖ {activity.location || trip.destination}</p>
                <PhotoCredit credit={activity.imageCredit} />
                {activity.sourceUrl && <a className="place-source-link" href={activity.sourceUrl} target="_blank" rel="noopener noreferrer">Tìm hiểu địa điểm ↗</a>}
                <div className="visual-activity-bottom"><a href={mapsUrl(`${activity.name} ${activity.location || trip.destination}`)} target="_blank" rel="noopener noreferrer">Xem bản đồ ↗</a>
                  <select value={activity.priority} aria-label={`Ưu tiên ${activity.name}`} onChange={event => onPriorityChange(dayIndex, index, event.target.value as Priority)}>
                    <option value="high">● Ưu tiên cao</option><option value="medium">● Vừa phải</option><option value="low">● Linh hoạt</option>
                  </select></div>
                <ActivityActions activity={activity} destination={trip.destination} onVisited={() => onVisitedChange?.(dayIndex, index)} />
              </div>
            </div>
          </article>)}
          {!day.activities.length && <p className="suggestion-empty">Ngày này đang trống. Thêm một trải nghiệm từ các gợi ý bên dưới nhé.</p>}
        </div>}
      </div>
      <aside className="result-summary"><span className="eyebrow">CHUYẾN ĐI CỦA BẠN</span><h3>Mọi thứ trong tầm tay</h3><p>Chỉnh ưu tiên, thêm điểm dừng yêu thích rồi lưu lại để tiếp tục chuẩn bị.</p>
        <div className="journey-progress"><span>Hộ chiếu trải nghiệm</span><strong>{trip.itinerary.flatMap(day => day.activities).filter(activity => activity.visited).length} / {activityCount} điểm đã đi</strong><progress max={activityCount || 1} value={trip.itinerary.flatMap(day => day.activities).filter(activity => activity.visited).length} /><Link to="/favorites">Mở bộ sưu tập yêu thích ↗</Link></div>
        <dl><div><dt>Ngân sách dự kiến</dt><dd>{trip.budget.toLocaleString('vi-VN')}đ</dd></div><div><dt>Hành trình</dt><dd>{trip.days} ngày · {activityCount} điểm dừng</dd></div></dl>
        <button className="btn-primary-large" onClick={onSave}>Lưu chuyến đi của tôi ↗</button>
        <details className="itinerary-source-details"><summary>Nguồn dữ liệu & lưu ý</summary><p>{trip.generationSource === 'draft' ? 'Đây là khung hoạt động chưa xác minh địa điểm.' : `Điểm dừng từ ${trip.sourceLabel || 'bộ sưu tập gợi ý'}.`} Lịch trình được sắp xếp tự động, chưa kết nối mô hình AI. Kiểm tra giờ mở cửa và đường đi trước khi ghé. Nguồn và giấy phép ảnh được ghi tại từng địa điểm.</p></details>
      </aside>
    </div>
    <TripSuggestions trip={trip} dayNumber={activeDay} onAddPlace={onAddPlace} onSelectHotel={onSelectHotel} />
    <div className="result-save-bar"><div><strong>Chuyến đi theo cách của bạn.</strong><p>Lưu lại và biến những dự định thành kỷ niệm.</p></div><button className="btn-primary-large" onClick={onSave}>Lưu lịch trình này ↗</button></div>
  </section>;
}
