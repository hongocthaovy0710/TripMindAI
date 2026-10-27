import type { PackingItem } from '../types/index.ts';

export function createPackingChecklist(): PackingItem[] {
  return [
    'CMND / CCCD / Hộ chiếu gốc',
    'Vé máy bay / Vé tàu / Xác nhận phòng',
    'Kem chống nắng & Kính râm',
    'Sạc điện thoại & Sạc dự phòng',
    'Thuốc say xe & Thuốc cảm cơ bản',
    'Tiền mặt & Thẻ ATM',
  ].map((text, index) => ({ id: `packing-${index}`, text, done: false }));
}
