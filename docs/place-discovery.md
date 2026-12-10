# Tìm địa điểm và ảnh từ nguồn công khai

## Chạy dự án

Tại thư mục gốc, chạy `./start.ps1`. Script kiểm tra backend cổng 8000 và frontend cổng 5173, khởi động phần chưa chạy. Không cần Google API key cho các nguồn hiện dùng.

Nếu chạy từng phần:

```powershell
# Terminal 1, từ thư mục gốc
.\apps\api\.venv313\Scripts\python.exe -m uvicorn tripmind.main:app --app-dir apps/api --port 8000 --reload

# Terminal 2
cd apps/web
npm run dev
```

Frontend dùng `/api/v1` thông qua Vite proxy đến backend. Nếu triển khai bản build, máy chủ triển khai phải proxy `/api` đến FastAPI tương tự. Vite preview chỉ phục vụ frontend; bộ sưu tập thu thập sẵn vẫn xem được, tìm điểm mới cần API.

## Luồng dữ liệu

1. Photon định vị điểm đến. Wikipedia tiếng Việt và tiếng Anh cũng tìm bài có tọa độ làm nguồn dự phòng.
2. Wikipedia Geosearch tìm các bài du lịch quanh tọa độ; tìm theo từ khóa bổ sung cho vùng ít bài trong bán kính 10 km. Mỗi kết quả có liên kết nguồn và tọa độ; các kết quả bổ sung được giới hạn trong 80 km, không khẳng định đường đi đã tối ưu.
3. OpenStreetMap/Overpass bổ sung địa điểm, quán ăn và nơi lưu trú khi dịch vụ khả dụng. Lỗi Overpass không làm mất kết quả Wikipedia.
   Wikivoyage bổ sung các mục See/Do/Eat/Drink/Buy/Sleep từ bài hướng dẫn của điểm đến. Mỗi mục giữ liên kết bài gốc; mục không có tọa độ vẫn giữ địa chỉ, không được gán tọa độ giả.
4. Wikimedia Commons trả ảnh kèm tác giả, liên kết trang ảnh và giấy phép. Chỉ dùng ảnh có thông tin giấy phép tái sử dụng; thông tin ghi công được giữ trong địa điểm, lịch trình và mục yêu thích.
5. Dữ liệu thành công được cache vào `apps/api/tripmind/discovery.db` trong 7 ngày. Nếu nguồn trực tuyến lỗi, dữ liệu cũ được dùng lại. Kết quả rỗng không được lưu thành dữ liệu thành công.
6. `apps/web/public/data/discovery.json` là bản thu thập công khai đi kèm repo. Frontend dùng bản này nếu backend không chạy hoặc nguồn bị giới hạn, cho các điểm đến đã thu thập. Bản này không giới hạn các điểm đến có thể tìm khi backend và nguồn trực tuyến hoạt động.

Chữ có dấu và tên quốc tế được giữ nguyên khi hiển thị. Chuẩn hóa tìm kiếm không xóa chữ Nhật/Trung. Mỗi nguồn được xử lý độc lập; không cần tất cả nguồn đều thành công.

### Kiểm tra vị trí điểm đến (resolver v2)

Kết quả Photon là nhà hàng, quán ăn hoặc doanh nghiệp không được dùng làm tâm điểm chuyến đi. Ví dụ “Tokyo Deli” tại Việt Nam không phải Tokyo tại Nhật Bản. Bài Wikipedia có tên thành phố khớp chính xác được ưu tiên; không xác minh được thì báo lỗi, không tự chọn kết quả đầu tiên. Hậu tố hành chính như “(thành phố)” được xử lý để không loại nhầm địa danh hợp lệ.

Cache và bộ sưu tập phải mang `resolutionVersion: 2`. Cache cũ bị bỏ qua; dùng `apps/api/repair_discovery_catalog.py` để xác minh lại dữ liệu công khai. Kết quả có tọa độ được kiểm tra lại tại backend và frontend, giới hạn cách tâm điểm đã xác minh 80 km. Các mục Wikivoyage không có tọa độ vẫn chỉ có bằng chứng từ bài hướng dẫn và địa chỉ; chưa được xác nhận tuyến đường.

Giao diện ghi rõ “Sắp xếp tự động · Chưa kết nối AI”. Hiện không có API key AI và chưa gọi mô hình ngôn ngữ. API key cho mô hình không thay thế việc kiểm chứng đúng thành phố và vị trí. Lịch trình đã lưu từ phiên bản cũ cần tạo lại, ứng dụng không tự xóa chúng.

## Thu thập và cập nhật dữ liệu

```powershell
# Chạy từ thư mục gốc. Các lệnh ghi thêm/cập nhật bộ sưu tập công khai.
.\apps\api\.venv313\Scripts\python.exe apps/api/collect_destinations.py --query "Huế" --query "Kyoto" --pause 8

# Bỏ qua cache để cập nhật dữ liệu từ nguồn gốc
.\apps\api\.venv313\Scripts\python.exe apps/api/collect_destinations.py --query "Huế" --refresh

# Tải ảnh bìa và tối đa 8 ảnh đầu mỗi điểm đến về public/images/discovered
.\apps\api\.venv313\Scripts\python.exe apps/api/collect_destinations.py --download-images
```

Ảnh tải về giữ thông tin tác giả và giấy phép trong JSON. Ảnh khác vẫn dùng URL Wikimedia. Nếu tải ảnh thất bại, URL gốc được giữ lại; ảnh không tải được trên trình duyệt có ảnh dự phòng. Công cụ kiểm tra thủ công kết nối nguồn: `apps/api/check_discovery.py`.

## Giới hạn

- Nguồn công khai có thể trả HTTP 429 hoặc tạm ngừng; không có bảo đảm bao phủ mọi địa danh. Cache và các nguồn độc lập giảm ảnh hưởng, không thay thế dữ liệu chưa tồn tại.
- Các thẻ “Chưa có giá” không được diễn giải thành miễn phí. Tổng lịch trình chỉ cộng khoản đã biết; cần kiểm tra giá và giờ mở cửa thực tế.
- Không cào HTML Google Maps, không dùng đánh giá/ảnh Google giả lập. Nếu bổ sung Google, dùng Places API chính thức với khóa API và cấu hình tài khoản phù hợp.
- Bộ sắp lịch trình hiện là thuật toán chọn điểm dừng từ dữ liệu tìm được, chưa gọi LLM và chưa tính tuyến đường thực tế. Không tự tạo lịch trình chung chung khi không lấy được địa điểm ngoài danh sách; giao diện báo lỗi và cho thử lại.

## Tài liệu nguồn

- [Wikipedia Geosearch](https://www.mediawiki.org/wiki/API:Geosearch)
- [Wikimedia Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo)
- [Wikivoyage Listings](https://en.wikivoyage.org/wiki/Wikivoyage:Listings)
- [Photon](https://photon.komoot.io/)
- [OpenStreetMap](https://www.openstreetmap.org/copyright)
- [Google Places Text Search](https://developers.google.com/maps/documentation/places/web-service/text-search)
