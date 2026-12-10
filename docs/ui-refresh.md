# Cập nhật giao diện và trải nghiệm lịch trình

## Nội dung

- Navbar dùng đúng class của component: logo, menu desktop/mobile, avatar, tên dài có ellipsis, thông báo và dropdown; hỗ trợ Escape và trạng thái mở cho trình đọc màn hình.
- Bổ sung style còn thiếu cho footer, hồ sơ, danh sách chuyến đi/yêu thích, phương tiện, modal và form; sửa grid bị ép chiều rộng và các vùng dễ tràn trên mobile.
- Kết quả tạo lịch trình có ảnh bìa, số liệu tổng quan, các tab ngày, ảnh hoạt động, ưu tiên, tổng chi phí từng ngày, bản đồ và nút lưu. Form có thể thu gọn/mở lại để tạo lịch trình khác.
- Gợi ý theo điểm đến gồm lưu trú, ăn uống/ăn vặt, điểm tham quan và thuê xe. Có thêm điểm dừng vào ngày đang chọn, chặn trùng, tính lại chi phí và lưu lựa chọn khách sạn.
- Có chọn vị trí trong các hoạt động của ngày hiện tại để tìm khách sạn/quán ăn/điểm chơi hoặc thuê xe quanh điểm dừng đó trên Google Maps.
- Trang chuyến đi đã lưu cũng hiển thị ảnh và các gợi ý này; bản in giữ đủ ngày và ẩn khối gợi ý.
- Ảnh lưu trong `apps/web/public/images`, có fallback cục bộ; các điểm đến và các thẻ khách sạn dùng ảnh riêng. Trang `/photo-credits` ghi nguồn, tác giả và giấy phép. Script `apps/web/scripts/fetch-media.mjs` tái tạo bộ ảnh.
- Sửa link đăng ký, link tạo chuyến đi ở footer, tham số lọc điểm đến từ trang chủ và phần tìm kiếm. Thông báo nổi tự đóng sau 6 giây và có nút đóng; vẫn giữ nội dung trong hộp thông báo.

## Dữ liệu và phạm vi

Gợi ý là dữ liệu mẫu theo thành phố, không xác nhận khoảng cách thực tế tới từng hoạt động, giờ mở cửa hoặc giá hiện tại. Nút bản đồ tìm địa điểm để người dùng kiểm tra. Ảnh món ăn, phòng nghỉ và phương tiện là minh họa. Chọn khách sạn không đặt phòng và không tự cộng tiền lưu trú/thuê xe vào tổng hoạt động.

Các điểm đến chưa có trong catalog giữ nguyên tên, nhận lịch trình chung và link tìm bản đồ; không gán nhầm ảnh hoặc khách sạn Đà Lạt. Lịch trình tạo từ API được giữ nguyên; fallback local chỉ dùng khi API thất bại hoặc quá thời gian chờ.

Dữ liệu chuyến đi vẫn theo cơ chế localStorage hiện tại; chưa thay backend hoặc tích hợp dịch vụ đặt phòng/thuê xe thật.

## Kiểm tra

Trong `apps/web`, chạy `npm test` và `npm run build`.

Kiểm thử gồm các hàm ngân sách, tìm kiếm, checklist, xuất dữ liệu; catalog/ảnh có đủ file, ảnh khách sạn không trùng, gợi ý đúng thành phố, không gán nhầm điểm đến lạ; render thật bằng React SSR cho kết quả của 8 điểm đến, chuyến đi cũ, navbar với tên dài và các trang chính.

Chưa xác minh trực quan trên trình duyệt: browser access host không khả dụng; lần thử mở Brave qua Computer Use hết thời gian chờ cấp quyền. Trước khi phát hành, kiểm tra desktop và viewport 390px: menu/tên dài, tạo lịch trình, đổi ngày/ưu tiên, bốn tab gợi ý, thêm hoạt động, chọn khách sạn, lưu/reload và bản in.
