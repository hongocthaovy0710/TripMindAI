import TravelImage from './TravelImage';
import PhotoCredit from './PhotoCredit';
import { Link } from 'react-router-dom';
import type { Place } from '../types';
import { useApp } from '../context/AppContext';
import { budgetSummary } from '../utils/tripBudget';
import { displayTripDate } from '../utils/tripDates';
import { resolveDestination } from '../utils/tripSuggestions';

interface Props {
  place: Place;
  onAddToTrip?: (place: Place) => void;
}

export function PlaceCard({ place, onAddToTrip }: Props) {
  const { isFavorite, toggleFavorite, rememberPlaces } = useApp();
  const fav = isFavorite(place.id);

  const CATEGORY_LABELS: Record<string, string> = {
    attraction: '📍 Địa điểm',
    restaurant: '🍜 Nhà hàng',
    cafe: '☕ Cà phê',
    hotel: '🏨 Khách sạn',
    activity: '🎯 Hoạt động',
    shopping: '🛍 Mua sắm',
  };

  return (
    <div className="place-card">
      <div className="card-image-wrap">
        <Link to={`/places/${place.id}`} aria-label={`Khám phá ${place.name}`}>
        <TravelImage
          src={place.image}
          alt={place.name}
          className="card-image"
          loading="lazy"
        />
        </Link>
        <button
          className={`fav-btn ${fav ? 'active' : ''}`}
          onClick={(e) => { e.stopPropagation(); rememberPlaces([place]); toggleFavorite(place.id); }}
          aria-label={fav ? `Bỏ yêu thích ${place.name}` : `Yêu thích ${place.name}`}
          aria-pressed={fav}
        >
          {fav ? '❤️' : '🤍'}
        </button>
        <span className="cat-badge">{CATEGORY_LABELS[place.category] ?? place.category}</span>
      </div>
      <div className="card-body">
        <PhotoCredit credit={place.imageCredit} />
        <h3 className="card-title"><Link to={`/places/${place.id}`}>{place.name}</Link></h3>
        <div className="card-location">📍 {place.location}</div>
        <div className="card-meta">
          {place.rating > 0 && <span className="rating">⭐ {place.rating}</span>}
          {place.reviewCount > 0 && <span className="review-count">({place.reviewCount.toLocaleString()})</span>}
        </div>
        <p className="card-desc">{place.description.slice(0, 80)}…</p>
        {place.sourceUrl && <a className="place-source-link" href={place.sourceUrl} target="_blank" rel="noopener noreferrer">{place.dataSource || 'Nguồn địa điểm'} ↗</a>}
        {onAddToTrip && (
          <button
            className="btn-add"
            onClick={(e) => { e.stopPropagation(); onAddToTrip(place); }}
          >
            ➕ Thêm vào lịch trình
          </button>
        )}
      </div>
    </div>
  );
}

interface HotelProps {
  hotel: import('../types').Hotel;
  onAddToTrip?: (hotel: import('../types').Hotel) => void;
}

export function HotelCard({ hotel, onAddToTrip }: HotelProps) {
  const { isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(hotel.id);

  return (
    <div className="place-card">
      <div className="card-image-wrap">
        <Link to={`/hotels/${hotel.id}`} aria-label={`Xem ${hotel.name}`}>
        <TravelImage
          src={hotel.image}
          alt={hotel.name}
          className="card-image"
          loading="lazy"
        />
        </Link>
        <button
          className={`fav-btn ${fav ? 'active' : ''}`}
          onClick={(e) => { e.stopPropagation(); toggleFavorite(hotel.id); }}
          aria-label={fav ? `Bỏ yêu thích ${hotel.name}` : `Yêu thích ${hotel.name}`}
          aria-pressed={fav}
        >
          {fav ? '❤️' : '🤍'}
        </button>
        <span className="cat-badge">🏨 {hotel.type === 'homestay' ? 'Homestay' : hotel.type === 'villa' ? 'Villa' : hotel.type === 'hostel' ? 'Hostel' : 'Khách sạn'}</span>
      </div>
      <div className="card-body">
        <h3 className="card-title"><Link to={`/hotels/${hotel.id}`}>{hotel.name}</Link></h3>
        <div className="card-location">📍 {hotel.location}</div>
        <div className="card-meta">
          {hotel.rating > 0 && <span className="rating">⭐ {hotel.rating}</span>}
          {hotel.reviewCount > 0 && <span className="review-count">({hotel.reviewCount.toLocaleString()})</span>}
          <span className="price-tag">{hotel.pricePerNight.toLocaleString('vi-VN')}đ/đêm</span>
        </div>
        <div className="amenities-row">
          {hotel.amenities.slice(0, 3).map((a) => (
            <span key={a} className="amenity-chip">{a}</span>
          ))}
          {hotel.amenities.length > 3 && <span className="amenity-chip">+{hotel.amenities.length - 3}</span>}
        </div>
        {onAddToTrip && (
          <button
            className="btn-add"
            onClick={(e) => { e.stopPropagation(); onAddToTrip(hotel); }}
          >
            ➕ Thêm vào chuyến đi
          </button>
        )}
      </div>
    </div>
  );
}

interface TripCardProps {
  trip: import('../types').Trip;
  onDelete?: (id: string) => void;
  onView?: (id: string) => void;
}

export function TripCard({ trip, onDelete, onView }: TripCardProps) {
  const STATUS = {
    planning: { label: 'Đang lên kế hoạch', cls: 'status-planning' },
    upcoming: { label: 'Sắp diễn ra', cls: 'status-upcoming' },
    completed: { label: 'Đã hoàn thành', cls: 'status-done' },
  };
  const st = STATUS[trip.status] ?? STATUS.planning;
  const summary = budgetSummary(trip.budget, trip.estimated_cost);

  return (
    <div className="trip-card">
      <div
        className="trip-card-img"
        style={{
          backgroundImage: `url(${(trip.coverCredit ? trip.coverImage : resolveDestination(trip.destination, trip.destinationId)?.image || trip.coverImage) || '/images/fallback.svg'})`,
        }}
      >
        <span className={`status-chip ${st.cls}`}>{st.label}</span>
      </div>
      <div className="trip-card-body">
        <h3>{trip.destination}</h3>
        <div className="trip-meta">
          <span>📅 {trip.days} ngày</span>
          {displayTripDate(trip.startDate) && <span>🗓 {displayTripDate(trip.startDate)}</span>}
          <span>💰 {trip.budget.toLocaleString('vi-VN')}đ</span>
        </div>
        <div className="budget-bar-wrap">
          <div className="budget-bar">
            <div
              className={`budget-fill ${summary.overBudget ? 'over' : ''}`}
              style={{ width: `${summary.barPercent}%` }}
            />
          </div>
          <span className="budget-pct">{summary.percent}%{summary.overBudget ? ' · Vượt ngân sách' : ''}</span>
        </div>
        <div className="trip-card-actions">
          <button className="btn-sm primary" onClick={() => onView?.(trip.id)}>Xem lịch trình</button>
          {onDelete && (
            <button className="btn-sm danger" onClick={() => onDelete(trip.id)}>Xóa</button>
          )}
        </div>
      </div>
    </div>
  );
}
