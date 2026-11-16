import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Place, Trip } from '../types';
import { mapsUrl, tripSuggestions } from '../utils/tripSuggestions';
import TravelImage from './TravelImage';

type SuggestionTab = 'hotels' | 'food' | 'experiences' | 'transport';
interface Props {
  trip: Trip;
  dayNumber: number;
  onAddPlace: (place: Place, day: number) => void;
  onSelectHotel: (id: string) => void;
}

export default function TripSuggestions({ trip, dayNumber, onAddPlace, onSelectHotel }: Props) {
  const [tab, setTab] = useState<SuggestionTab>('hotels');
  const [anchors, setAnchors] = useState<Record<number, string>>({});
  const suggestions = tripSuggestions(trip);
  const dayActivities = trip.itinerary.find(day => day.day === dayNumber)?.activities || [];
  const mapAnchors = [...new Set([trip.destination, ...dayActivities.map(activity => `${activity.name}, ${activity.location || trip.destination}`)])];
  const mapAnchor = mapAnchors.includes(anchors[dayNumber]) ? anchors[dayNumber] : mapAnchors[1] || trip.destination;
  const tabs: { id: SuggestionTab; label: string; icon: string }[] = [
    { id: 'hotels', label: 'Nơi lưu trú', icon: '⌂' },
    { id: 'food', label: 'Ăn ngon & ăn vặt', icon: '♨' },
    { id: 'experiences', label: 'Đi đâu, chơi gì', icon: '✧' },
    { id: 'transport', label: 'Thuê xe & di chuyển', icon: '↗' },
  ];
  const localPlaces = tab === 'food' ? suggestions.food : suggestions.experiences;
  const hasSuggestions = tab === 'transport' || (tab === 'hotels' ? suggestions.hotels.length > 0 : localPlaces.length > 0);
  const searchTerm = tab === 'hotels' ? 'khách sạn' : tab === 'food' ? 'quán ăn' : tab === 'transport' ? 'thuê xe' : 'địa điểm tham quan';

  return <section className="trip-suggestions" aria-label="Gợi ý cho chuyến đi">
    <div className="suggestions-heading">
      <div><span className="eyebrow">THÊM MỘT CHÚT TRẢI NGHIỆM</span><h2>Trọn vẹn hơn ở {trip.destination}</h2>
        <p>Gợi ý cùng khu vực điểm đến. Xem vị trí và khoảng cách trên bản đồ trước khi ghé.</p></div>
      <a className="text-link" href={mapsUrl(`${searchTerm} gần ${mapAnchor}`)} target="_blank" rel="noopener noreferrer">Tìm quanh điểm dừng ↗</a>
    </div>
    <div className="suggestion-anchor"><label htmlFor="suggestion-anchor">⌖ Tìm trên bản đồ quanh</label>
      <select id="suggestion-anchor" value={mapAnchor} onChange={event => setAnchors(previous => ({ ...previous, [dayNumber]: event.target.value }))}>
        {mapAnchors.map(anchor => <option key={anchor} value={anchor}>{anchor}</option>)}
      </select><span>Ngày {dayNumber} · chọn vị trí để tìm gần hơn</span>
    </div>
    <div className="suggestion-tabs" role="tablist" aria-label="Loại gợi ý">
      {tabs.map((item, index) => <button key={item.id} id={`suggestion-${item.id}`} role="tab" aria-selected={tab === item.id} tabIndex={tab === item.id ? 0 : -1}
        onKeyDown={(event) => {
          const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length
            : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
          if (next < 0) return;
          event.preventDefault(); setTab(tabs[next].id);
          document.getElementById(`suggestion-${tabs[next].id}`)?.focus();
        }}
        aria-controls="suggestion-content" className={tab === item.id ? 'selected' : ''} onClick={() => setTab(item.id)}>
        <span aria-hidden="true">{item.icon}</span>{item.label}
      </button>)}
    </div>
    <div id="suggestion-content" role="tabpanel" aria-labelledby={`suggestion-${tab}`} className="suggestion-grid">
      {tab === 'hotels' && suggestions.hotels.slice(0, 3).map(hotel => <article className="suggestion-card" key={hotel.id}>
        <div className="suggestion-photo"><TravelImage src={hotel.image} alt={`Không gian lưu trú minh họa tại ${hotel.location}`} />
          <span className="photo-label">Lưu trú</span>{trip.hotelId === hotel.id && <span className="photo-selected">✓ Đã chọn</span>}</div>
        <div className="suggestion-info"><p className="suggestion-location">{hotel.location}</p><h3><Link to={`/hotels/${hotel.id}`}>{hotel.name}</Link></h3>
          <p className="suggestion-caption">{hotel.amenities.slice(0, 3).join(' · ')}</p>
          <div className="suggestion-price"><strong>{hotel.pricePerNight.toLocaleString('vi-VN')}đ</strong><span> / đêm · tham khảo</span></div>
          <div className="suggestion-actions"><button onClick={() => onSelectHotel(hotel.id)} disabled={trip.hotelId === hotel.id}>
            {trip.hotelId === hotel.id ? '✓ Đã lưu lựa chọn' : 'Chọn nơi lưu trú'}</button>
            <a href={mapsUrl(`${hotel.name} ${hotel.location}`)} target="_blank" rel="noopener noreferrer" aria-label={`Xem ${hotel.name} trên bản đồ`}>Bản đồ ↗</a></div>
        </div>
      </article>)}
      {(tab === 'food' || tab === 'experiences') && localPlaces.slice(0, 3).map(place => {
        const added = trip.itinerary.find(day => day.day === dayNumber)?.activities.some(activity => activity.placeId === place.id || activity.name === place.name);
        return <article className="suggestion-card" key={place.id}>
          <div className="suggestion-photo"><TravelImage src={place.image} alt={`Ảnh minh họa cho ${place.name}`} /><span className="photo-label">
            {place.category === 'shopping' ? 'Ăn vặt & chợ' : place.category === 'cafe' ? 'Cà phê' : tab === 'food' ? 'Ẩm thực' : 'Khám phá'}</span></div>
          <div className="suggestion-info"><p className="suggestion-location">{place.location}</p><h3><Link to={`/places/${place.id}`}>{place.name}</Link></h3>
            <p className="suggestion-caption">{place.tags.slice(0, 3).join(' · ')}</p>
            <div className="suggestion-price"><strong>{place.price ? `${place.price.toLocaleString('vi-VN')}đ` : 'Miễn phí'}</strong><span>{place.price ? ' / dự tính' : ' tham quan'}</span></div>
            <div className="suggestion-actions"><button disabled={added} onClick={() => onAddPlace(place, dayNumber)}>
              {added ? '✓ Đã có trong ngày' : `+ Thêm vào ngày ${dayNumber}`}</button>
              <a href={mapsUrl(`${place.name} ${place.location}`)} target="_blank" rel="noopener noreferrer">Bản đồ ↗</a></div>
          </div>
        </article>;
      })}
      {tab === 'transport' && [
        { name: 'Tự do trên hai bánh', type: 'Thuê xe máy', image: 'motorbike', price: '100.000–200.000đ', unit: '/ ngày', description: 'Linh hoạt cho chuyến đi ngắn và những con phố nhỏ.' },
        { name: 'Cả nhóm cùng khám phá', type: 'Thuê ô tô', image: 'car', price: '700.000–2.000.000đ', unit: '/ ngày', description: 'Thêm không gian cho gia đình, bạn bè và hành lý.' },
        { name: 'Đi nhẹ, tận hưởng nhiều', type: 'Taxi và xe đưa đón', image: 'hcmc', price: 'Hỏi giá theo chặng', unit: '', description: 'Phù hợp khi cần đưa đón sân bay hoặc di chuyển nhanh.' },
      ].map(option => <article className="suggestion-card" key={option.type}>
        <div className="suggestion-photo"><TravelImage src={`/images/${option.image}.jpg`} alt={`Ảnh minh họa ${option.type.toLowerCase()}`} /><span className="photo-label">{option.type}</span></div>
        <div className="suggestion-info"><p className="suggestion-location">Tìm tại {trip.destination}</p><h3>{option.name}</h3>
          <p className="suggestion-caption">{option.description}</p><div className="suggestion-price"><strong>{option.price}</strong><span>{option.unit}</span></div>
          <a className="suggestion-map-link" href={mapsUrl(`${option.type} gần ${mapAnchor}`)} target="_blank" rel="noopener noreferrer">Tìm điểm thuê / đón xe ↗</a>
        </div>
      </article>)}
      {!hasSuggestions && <div className="suggestion-empty"><h3>Khám phá thêm tại {trip.destination}</h3><p>Chưa có gợi ý được chọn sẵn cho khu vực này.</p>
        <a className="text-link" href={mapsUrl(`${searchTerm} ${trip.destination}`)} target="_blank" rel="noopener noreferrer">Tìm trên bản đồ ↗</a></div>}
    </div>
    <p className="suggestions-note">Giá tham khảo, ảnh minh họa. Lưu lựa chọn khách sạn chưa tạo đặt phòng; chi phí lưu trú và thuê xe chưa được cộng vào tổng hoạt động.</p>
  </section>;
}
