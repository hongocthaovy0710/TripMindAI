import { useState, type FormEvent } from 'react';
import type { Activity, DayPlan, Priority } from '../types';
import TripDialog from './TripDialog';

export default function ActivityEditor({ activity, day, itinerary, destination, onClose, onSave }: {
  activity?: Activity;
  day: number;
  itinerary: DayPlan[];
  destination: string;
  onClose: () => void;
  onSave: (activity: Activity, day: number) => void;
}) {
  const [targetDay, setTargetDay] = useState(day);
  const [name, setName] = useState(activity?.name ?? '');
  const [time, setTime] = useState(/^\d{2}:\d{2}$/.test(activity?.time ?? '') ? activity?.time : '');
  const [location, setLocation] = useState(activity?.location ?? '');
  const [cost, setCost] = useState(String(activity?.cost ?? 0));
  const [priority, setPriority] = useState<Priority>(activity?.priority ?? 'medium');
  const [notes, setNotes] = useState(activity?.notes ?? '');
  const [unknownCost, setUnknownCost] = useState(activity?.priceUnknown ?? false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    onSave({
      ...activity,
      id: activity?.id ?? crypto.randomUUID(),
      name: name.trim(),
      time: time || undefined,
      location: location.trim() || destination,
      cost: unknownCost ? 0 : Number(cost),
      priceUnknown: unknownCost,
      priority,
      notes: notes.trim() || undefined,
    }, targetDay);
  }

  return (
    <TripDialog title={activity ? 'Chỉnh sửa hoạt động' : 'Thêm hoạt động'} onClose={onClose}>
      <form className="modal-form activity-editor" onSubmit={submit}>
        <label>Tên hoạt động
          <input autoFocus required maxLength={180} value={name} onChange={event => setName(event.target.value)} />
        </label>
        <div className="form-row">
          <label>Ngày trong lịch trình
            <select value={targetDay} onChange={event => setTargetDay(Number(event.target.value))}>
              {itinerary.map(item => <option key={item.day} value={item.day}>Ngày {item.day}</option>)}
            </select>
          </label>
          <label>Giờ bắt đầu
            <input type="time" value={time} onChange={event => setTime(event.target.value)} />
          </label>
        </div>
        <label>Địa chỉ
          <input maxLength={200} value={location} onChange={event => setLocation(event.target.value)} placeholder={destination} />
        </label>
        <div className="form-row">
          <label>Chi phí dự kiến (VNĐ)
            <input type="number" min="0" max="999999999999" step="1" required={!unknownCost} disabled={unknownCost} value={cost} onChange={event => setCost(event.target.value)} />
          </label>
          <label>Mức ưu tiên
            <select value={priority} onChange={event => setPriority(event.target.value as Priority)}>
              <option value="high">Cao</option>
              <option value="medium">Trung bình</option>
              <option value="low">Linh hoạt</option>
            </select>
          </label>
        </div>
        <label className="unknown-cost-toggle">
          <input type="checkbox" checked={unknownCost} onChange={event => setUnknownCost(event.target.checked)} /> Chưa biết chi phí
        </label>
        <label>Ghi chú hoạt động
          <textarea rows={2} maxLength={1500} value={notes} onChange={event => setNotes(event.target.value)} />
        </label>
        <button className="btn-primary" type="submit" disabled={!name.trim()}>{activity ? 'Lưu thay đổi' : 'Thêm vào lịch trình'}</button>
      </form>
    </TripDialog>
  );
}
