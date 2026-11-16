import { useState } from 'react';
import type { Place, Priority, Trip } from '../types';
import { activityImage, mapsUrl, resolveDestination } from '../utils/tripSuggestions';
import { budgetSummary } from '../utils/tripBudget';
import TravelImage from './TravelImage';
import TripSuggestions from './TripSuggestions';

interface Props {
  trip: Trip;
  onSave: () => void;
  onPriorityChange: (dayIndex: number, activityIndex: number, priority: Priority) => void;
  onAddPlace: (place: Place, day: number) => void;
  onSelectHotel: (id: string) => void;
}

export default function ItineraryPreview({ trip, onSave, onPriorityChange, onAddPlace, onSelectHotel }: Props) {
  const [activeDay, setActiveDay] = useState(trip.itinerary[0]?.day || 1);
  const dayIndex = trip.itinerary.findIndex(day => day.day === activeDay);
  const day = trip.itinerary[dayIndex];
  const summary = budgetSummary(trip.budget, trip.estimated_cost);
  const activityCount = trip.itinerary.reduce((count, day) => count + day.activities.length, 0);
  const startDate = trip.startDate ? new Date(`${trip.startDate}T12:00:00`).toLocaleDateString('vi-VN') : 'Linh hoạt';

  return <section className="itinerary-result" id="itinerary-result" aria-label="Lịch trình được tạo">
    <div className="result-ready"><span>✓</span><div><strong>Lịch trình của bạn đã sẵn sàng</strong><p>Một chuyến đi mới, những trải nghiệm mới đang chờ.</p></div></div>
    <div className="itinerary-cover">
      <TravelImage src={resolveDestination(trip.destination, trip.destinationId)?.image || trip.coverImage} alt={`Khám phá ${trip.destination}`} loading="eager" />
      <div className="itinerary-cover-shade" />
      <div className="itinerary-cover-content"><span className="cover-kicker">YOUR NEXT LITTLE ADVENTURE</span><h2>Hẹn bạn ở<br />{trip.destination}.</h2>
        <div className="cover-pills"><span>◷ {trip.days} ngày khám phá</span><span>♧ {trip.travelers || 1} người đồng hành</span><span>↗ {startDate}</span></div>
      </div><span className="cover-signature">TripMind <b>AI</b></span>
    </div>
    <div className="result-stats-strip">
      <div><span>Ngân sách chuyến đi</span><strong>{trip.budget.toLocaleString('vi-VN')}<small>đ</small></strong></div>
      <div><span>Chi phí hoạt động</span><strong>{trip.estimated_cost.toLocaleString('vi-VN')}<small>đ</small></strong></div>
      <div><span>Trải nghiệm đã chọn</span><strong>{activityCount}<small> hoạt động</small></strong></div>
      <div><span>Ngân sách</span><strong className={summary.overBudget ? 'result-over-budget' : 'result-in-budget'}>{summary.overBudget ? 'Cần cân đối' : 'Trong kế hoạch'}<small> {summary.percent}%</small></strong></div>
    </div>
    <div className="result-planning-grid">
      <div className="result-day-panel">
        <div className="result-section-heading"><div><span className="eyebrow">ĐI CHẬM LẠI, TRẢI NGHIỆM NHIỀU HƠN</span><h2>Lịch trình từng ngày</h2></div><span className="outline-chip">{trip.days} ngày · {activityCount} điểm dừng</span></div>
        <div className="result-day-tabs" aria-label="Chọn ngày xem lịch trình">
          {trip.itinerary.map(item => <button key={item.day} aria-pressed={activeDay === item.day} className={activeDay === item.day ? 'active' : ''} onClick={() => setActiveDay(item.day)}>
            <span>NGÀY {String(item.day).padStart(2, '0')}</span><small>{item.activities.length} trải nghiệm</small>
          </button>)}
        </div>
        {day && <div className="visual-timeline">
          <div className="day-cost-caption"><span>Một ngày đáng nhớ tại {trip.destination}</span><strong>{day.activities.reduce((sum, activity) => sum + activity.cost, 0).toLocaleString('vi-VN')}đ / ngày</strong></div>
          {day.activities.map((activity, index) => <article className="visual-activity" key={activity.id || index}>
            <div className="visual-time"><strong>{activity.time || 'Linh hoạt'}</strong><span /></div>
            <div className="visual-activity-card"><TravelImage src={activityImage(activity, trip.destination)} alt={`Ảnh minh họa ${activity.name}`} className="visual-activity-photo" />
              <div className="visual-activity-info"><div className="activity-title-row"><span className="activity-order">ĐIỂM DỪNG {String(index + 1).padStart(2, '0')}</span><span className="activity-price">{activity.cost ? `${activity.cost.toLocaleString('vi-VN')}đ` : 'Miễn phí'}</span></div>
                <h3>{activity.name}</h3><p>⌖ {activity.location || trip.destination}</p>
                <div className="visual-activity-bottom"><a href={mapsUrl(`${activity.name} ${activity.location || trip.destination}`)} target="_blank" rel="noopener noreferrer">Xem bản đồ ↗</a>
                  <select value={activity.priority} aria-label={`Ưu tiên ${activity.name}`} onChange={event => onPriorityChange(dayIndex, index, event.target.value as Priority)}>
                    <option value="high">● Ưu tiên cao</option><option value="medium">● Vừa phải</option><option value="low">● Linh hoạt</option>
                  </select></div>
              </div>
            </div>
          </article>)}
          {!day.activities.length && <p className="suggestion-empty">Ngày này đang trống. Thêm một trải nghiệm từ các gợi ý bên dưới nhé.</p>}
        </div>}
      </div>
      <aside className="result-summary"><span className="eyebrow">CHUYẾN ĐI CỦA BẠN</span><h3>Mọi thứ trong tầm tay</h3><p>Chỉnh ưu tiên, thêm điểm dừng yêu thích rồi lưu lại để tiếp tục chuẩn bị.</p>
        <div className="summary-budget"><span>Hoạt động / ngân sách</span><strong>{summary.percent}%</strong><div><span style={{ width: `${summary.barPercent}%`, background: summary.overBudget ? 'var(--danger)' : undefined }} /></div></div>
        <dl><div><dt>{summary.overBudget ? 'Vượt ngân sách' : 'Ngân sách còn lại'}</dt><dd>{(summary.overBudget ? summary.excess : summary.remaining).toLocaleString('vi-VN')}đ</dd></div>
          <div><dt>Hoạt động / người</dt><dd>{Math.round(trip.estimated_cost / (trip.travelers || 1)).toLocaleString('vi-VN')}đ</dd></div></dl>
        <button className="btn-primary-large" onClick={onSave}>Lưu chuyến đi của tôi ↗</button><p className="summary-footnote">Bạn có thể tiếp tục chỉnh sửa sau khi lưu. Giá hoạt động là ước tính; ảnh dùng để minh họa trải nghiệm.</p>
      </aside>
    </div>
    <TripSuggestions trip={trip} dayNumber={activeDay} onAddPlace={onAddPlace} onSelectHotel={onSelectHotel} />
    <div className="result-save-bar"><div><strong>Chuyến đi theo cách của bạn.</strong><p>Lưu lại và biến những dự định thành kỷ niệm.</p></div><button className="btn-primary-large" onClick={onSave}>Lưu lịch trình này ↗</button></div>
  </section>;
}
