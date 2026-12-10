import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DiscoveryResult } from '../types';
import { getDiscoveryCatalog } from '../utils/discovery';
import TravelImage from './TravelImage';

export default function DiscoveredDestinations() {
  const [catalog, setCatalog] = useState<DiscoveryResult[]>([]);
  useEffect(() => { let active = true; getDiscoveryCatalog().then(items => { if (active) setCatalog(items); }); return () => { active = false; }; }, []);
  if (!catalog.length) return null;
  return <section className="section discovered-destinations"><div className="section-header"><div><span className="eyebrow">THẾ GIỚI RỘNG HƠN BẠN NGHĨ</span><h2>Đi xa hơn những điểm đến quen thuộc</h2><p>Điểm tham quan, quán ăn từ Wikipedia và Wikivoyage, ảnh từ Wikimedia. Và bạn còn có thể tìm những nơi khác.</p></div><Link to="/explore" className="see-all">Khám phá tất cả ↗</Link></div>
    <div className="discovered-destination-grid">{catalog.map(item => <Link key={item.query} to={`/explore?q=${encodeURIComponent(item.query)}`} className="discovered-destination-card">
      <TravelImage src={item.coverImage} alt={`Khám phá ${item.query}`} /><div><span>⌖ {item.places.length} địa điểm</span><h3>{item.query}</h3><p>Khám phá hành trình mới ↗</p></div>
    </Link>)}</div><p className="discovery-attribution">Ảnh © các tác giả Wikimedia Commons. Tác giả, giấy phép và nguồn được ghi tại từng địa điểm.</p></section>;
}
