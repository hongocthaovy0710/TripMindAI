import TravelImage from '../components/TravelImage';
import { useEffect, useState } from 'react';

interface Credit { name: string; source: string; author?: string; license: string }
export default function PhotoCreditsPage() {
  const [credits, setCredits] = useState<Credit[]>([]);
  useEffect(() => { fetch('/images/credits.json').then(response => response.json()).then(setCredits).catch(() => setCredits([])); }, []);
  return <div className="page-container photo-credits"><span className="eyebrow">TRIPMIND JOURNAL</span><h1>Nguồn ảnh & lời cảm ơn</h1>
    <p>Ảnh du lịch được lưu cùng ứng dụng để hiển thị ổn định. Khung hình có thể được cắt khi hiển thị. Ảnh món ăn, phòng nghỉ và phương tiện mang tính minh họa, không xác nhận hình ảnh thực tế của một cơ sở kinh doanh.</p>
    <div className="credits-grid">{credits.map(credit => <article key={credit.name}><TravelImage src={`/images/${credit.name}.jpg`} alt={credit.name} loading="lazy" />
      <h2>{credit.name}</h2><p>{credit.author || 'Nhiếp ảnh gia trên Unsplash'}</p>
      <a href={credit.source} target="_blank" rel="noopener noreferrer">Xem nguồn ảnh ↗</a><br />
      <a href={credit.license === 'CC BY 2.0' ? 'https://creativecommons.org/licenses/by/2.0/' : credit.license === 'CC BY 4.0' ? 'https://creativecommons.org/licenses/by/4.0/' : credit.license === 'CC0 1.0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://unsplash.com/license'} target="_blank" rel="noopener noreferrer">{credit.license}</a>
    </article>)}</div></div>;
}
