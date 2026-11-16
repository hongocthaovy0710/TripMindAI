import type { Place, PlaceCategory, Hotel } from '../types/index.ts';

// Curated demo suggestions. Prices are illustrative, not live quotations.
type Guide = [string, string, string, PlaceCategory, number, string, string];
const guides: Guide[] = [
  ['danang', 'mi-quang', 'Mì Quảng khu Hải Châu', 'restaurant', 45000, 'Hải Châu, Đà Nẵng', 'food'],
  ['danang', 'cho-con', 'Ăn vặt chợ Cồn', 'shopping', 50000, 'Chợ Cồn, Hải Châu, Đà Nẵng', 'snack'],
  ['danang', 'cafe-son-tra', 'Cà phê ven biển Sơn Trà', 'cafe', 45000, 'Sơn Trà, Đà Nẵng', 'cafe'],
  ['hoian', 'cao-lau', 'Cao lầu phố cổ', 'restaurant', 50000, 'Trần Phú, Hội An', 'food'],
  ['hoian', 'cho-dem', 'Ăn vặt chợ đêm Nguyễn Hoàng', 'shopping', 60000, 'Nguyễn Hoàng, Hội An', 'market'],
  ['hoian', 'an-bang', 'Dạo biển An Bàng', 'attraction', 0, 'Cẩm An, Hội An', 'beach'],
  ['phuquoc', 'cho-dem', 'Ăn vặt chợ đêm Phú Quốc', 'shopping', 80000, 'Dương Đông, Phú Quốc', 'market'],
  ['phuquoc', 'hai-san', 'Hải sản khu Dương Đông', 'restaurant', 200000, 'Dương Đông, Phú Quốc', 'dining'],
  ['phuquoc', 'cafe', 'Cà phê ngắm hoàng hôn', 'cafe', 65000, 'Dương Tơ, Phú Quốc', 'cafe'],
  ['hanoi', 'ho-guom', 'Dạo quanh Hồ Gươm', 'attraction', 0, 'Hoàn Kiếm, Hà Nội', 'hanoi'],
  ['hanoi', 'pho', 'Phở buổi sáng phố cổ', 'restaurant', 60000, 'Hoàn Kiếm, Hà Nội', 'food'],
  ['hanoi', 'cafe-trung', 'Cà phê trứng phố cổ', 'cafe', 45000, 'Hoàn Kiếm, Hà Nội', 'cafe'],
  ['hanoi', 'an-vat', 'Ăn vặt chợ Đồng Xuân', 'shopping', 50000, 'Đồng Xuân, Hà Nội', 'snack'],
  ['hcmc', 'buu-dien', 'Bưu điện Trung tâm Sài Gòn', 'attraction', 0, 'Bến Nghé, TP. Hồ Chí Minh', 'hcmc'],
  ['hcmc', 'com-tam', 'Cơm tấm Sài Gòn', 'restaurant', 60000, 'Khu trung tâm TP. Hồ Chí Minh', 'dining'],
  ['hcmc', 'ho-thi-ky', 'Ăn vặt chợ Hồ Thị Kỷ', 'shopping', 80000, 'Hồ Thị Kỷ, TP. Hồ Chí Minh', 'market'],
  ['hcmc', 'cafe', 'Cà phê chung cư Nguyễn Huệ', 'cafe', 55000, 'Nguyễn Huệ, TP. Hồ Chí Minh', 'cafe'],
  ['nhatrang', 'tran-phu', 'Dạo biển Trần Phú', 'attraction', 0, 'Trần Phú, Nha Trang', 'nhatrang-beach'],
  ['nhatrang', 'bun-ca', 'Bún cá Nha Trang', 'restaurant', 45000, 'Khu trung tâm Nha Trang', 'food'],
  ['nhatrang', 'cho-dem', 'Khám phá chợ đêm Nha Trang', 'shopping', 60000, 'Trần Phú, Nha Trang', 'snack'],
  ['nhatrang', 'cafe', 'Cà phê ven biển', 'cafe', 50000, 'Trần Phú, Nha Trang', 'cafe'],
  ['nhatrang', 'hon-chong', 'Khám phá Hòn Chồng', 'attraction', 30000, 'Vĩnh Phước, Nha Trang', 'beach'],
  ['sapa', 'ta-van', 'Khám phá bản Tả Van', 'activity', 100000, 'Tả Van, Sa Pa', 'sapa'],
  ['sapa', 'do-nuong', 'Đồ nướng khu trung tâm Sa Pa', 'restaurant', 120000, 'Khu trung tâm Sa Pa', 'dining'],
  ['sapa', 'cafe', 'Cà phê ngắm núi', 'cafe', 60000, 'Khu trung tâm Sa Pa', 'cafe'],
  ['sapa', 'cat-cat', 'Khám phá bản Cát Cát', 'attraction', 150000, 'Cát Cát, Sa Pa', 'mountain'],
  ['sapa', 'cho', 'Quà vặt chợ Sa Pa', 'shopping', 50000, 'Chợ Sa Pa', 'snack'],
  ['dalat', 'banh-trang', 'Bánh tráng nướng chợ Đà Lạt', 'restaurant', 35000, 'Nguyễn Thị Minh Khai, Đà Lạt', 'snack'],
];

export const localGuidePlaces: Place[] = guides.map(([destinationId, slug, name, category, price, location, image]) => ({
  id: `${destinationId}-${slug}`, destinationId, name, category, price, location,
  image: `/images/${image}.jpg`, description: `Gợi ý khám phá khu vực ${location}. Kiểm tra địa điểm và giờ mở cửa trên bản đồ trước khi ghé.`,
  rating: 0, reviewCount: 0, priceLabel: price ? `Khoảng ${price.toLocaleString('vi-VN')}đ` : 'Miễn phí tham quan',
  tags: category === 'restaurant' || category === 'shopping' ? ['ẩm thực', 'đặc sản'] : ['khám phá', 'check-in'],
}));

export const localGuideHotels: Hotel[] = [
  ['hcmc', 'Hotel Nikko Sài Gòn', 'Nguyễn Văn Cừ, TP. Hồ Chí Minh', 2800000, 'stay-suite'],
  ['nhatrang', 'Novotel Nha Trang', 'Trần Phú, Nha Trang', 1800000, 'stay-apartment'],
  ['sapa', 'Hotel de la Coupole', 'Hoàng Liên, Sa Pa', 3500000, 'stay-city'],
  ['danang', 'Khách sạn khu Mỹ Khê', 'Mỹ Khê, Đà Nẵng', 650000, 'stay-garden'],
  ['hoian', 'Homestay khu Cẩm Châu', 'Cẩm Châu, Hội An', 550000, 'stay-cozy'],
  ['phuquoc', 'Khách sạn khu Dương Đông', 'Dương Đông, Phú Quốc', 700000, 'stay-retreat'],
  ['hanoi', 'Khách sạn khu phố cổ', 'Hoàn Kiếm, Hà Nội', 800000, 'stay-home'],
].map(([destinationId, name, location, price, image], index) => ({
  id: `guide-hotel-${index}`, destinationId: String(destinationId), name: String(name), location: String(location),
  type: 'hotel', description: 'Gợi ý lưu trú trong khu vực điểm đến. Giá và tiện nghi cần xác nhận với nơi lưu trú.',
  image: `/images/${image}.jpg`, pricePerNight: Number(price), rating: 0, reviewCount: 0,
  amenities: ['Tham khảo trên bản đồ'], tags: ['gợi ý lưu trú'],
}));
