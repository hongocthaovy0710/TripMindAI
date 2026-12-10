import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Hotel, Place } from '../types';
import { useApp } from '../context/AppContext';
import { addPlaceToDay, resolveDestination } from '../utils/tripSuggestions';
import { displayTripDate } from '../utils/tripDates';
import { destinations } from '../data/destinations';
import TripDialog from './TripDialog';

export default function SaveToTripDialog({ item, onClose }: {
  item: { place: Place } | { hotel: Hotel };
  onClose: () => void;
}) {
  const { savedTrips, updateTrip, addNotification } = useApp();
  const place = 'place' in item ? item.place : undefined;
  const hotel = 'hotel' in item ? item.hotel : undefined;
  const name = place?.name ?? hotel?.name;
  const destination = place?.destinationId ?? hotel?.destinationId;
  const trips = savedTrips.filter(trip => hotel || trip.itinerary.length > 0);
  const [tripId, setTripId] = useState(() => trips.find(trip => resolveDestination(trip.destination)?.id === destination)?.id ?? trips[0]?.id);
  const [day, setDay] = useState<number>();
  const [error, setError] = useState('');
  const trip = trips.find(item => item.id === tripId);
  const selectedDay = day ?? trip?.itinerary[0]?.day;
  const tripDestination = trip && resolveDestination(trip.destination)?.id;
  const itemDestination = destinations.find(item => item.id === destination);
  const destinationMismatch = itemDestination && tripDestination && itemDestination.id !== tripDestination;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!trip) return;
    const updated = place && selectedDay !== undefined ? addPlaceToDay(trip, place, selectedDay)
      : hotel ? { ...trip, hotelId: hotel.id } : trip;
    if (updated === trip) {
      setError('Địa điểm này đã có trong ngày đã chọn.');
      return;
    }
    updateTrip(updated);
    addNotification(place ? `Đã thêm ${name} vào ngày ${selectedDay}.` : `Đã lưu ${name} làm nơi lưu trú.`, 'success');
    onClose();
  }

  return (
    <TripDialog title={place ? 'Thêm vào lịch trình' : 'Lưu nơi lưu trú'} onClose={onClose}>
      <form className="modal-form activity-editor" onSubmit={submit}>
        <p>{name}</p>
        {trips.length === 0 ? <>
          <p>Bạn cần một lịch trình đã lưu để thêm mục này.</p>
          <Link className="btn-primary" to="/create-trip" state={{ destination: itemDestination?.name ?? place?.location ?? hotel?.location }} onClick={onClose}>Tạo lịch trình</Link>
        </> : <>
          <label>Chuyến đi
            <select value={tripId ?? ''} onChange={event => { setTripId(event.target.value); setDay(undefined); setError(''); }}>
              {trips.map(item => <option key={item.id} value={item.id}>{item.destination} · {item.days} ngày{item.startDate ? ` · ${displayTripDate(item.startDate)}` : ''}</option>)}
            </select>
          </label>
          {place && <label>Ngày trong lịch trình
            <select value={selectedDay ?? ''} onChange={event => { setDay(Number(event.target.value)); setError(''); }}>
              {trip?.itinerary.map(item => <option key={item.day} value={item.day}>Ngày {item.day}</option>)}
            </select>
          </label>}
          {destinationMismatch && <p className="text-warn">Mục này ở khu vực khác với điểm đến của chuyến đi.</p>}
          {hotel && <p className="sub-text">Lựa chọn lưu trú sẽ hiển thị trong lịch trình. Bạn có thể kiểm tra giá và tình trạng phòng với nơi lưu trú.</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn-primary" type="submit">{place ? 'Thêm địa điểm' : 'Lưu nơi lưu trú'}</button>
        </>}
      </form>
    </TripDialog>
  );
}
