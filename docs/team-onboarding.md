# Bàn giao cho thành viên mới

Đọc [tiến độ theo tuần](weekly-progress.md) trước khi nhận task. Các mốc tháng 10–11 là bản bổ sung hồi tố ngày 16/11/2026; không dùng timestamp Git để suy ra thời điểm triển khai thực tế.

## Chạy local trên Windows

Cài Python 3.13 và Node.js 22.18 trở lên (để chạy test TypeScript trực tiếp), mở hai terminal CMD:

```cmd
cd /d D:\TripMindAI\apps\api
py -3.13 -m venv .venv313
.\.venv313\Scripts\python.exe -m pip install -r requirements.txt
.\.venv313\Scripts\python.exe -m uvicorn tripmind.main:app --reload --port 8000
```

```cmd
cd /d D:\TripMindAI\apps\web
npm.cmd ci
npm.cmd run dev
```

Mở http://localhost:5173, API tại http://127.0.0.1:8000/docs. Nếu thiếu runtime, dùng `py install 3.13` trước. Không tạo đè môi trường Python cũ khi đổi phiên bản interpreter.

## Dữ liệu và giới hạn cần biết

- SQLite tự tạo trong `apps/api/tripmind/tripmind.db`, có thể đổi đường dẫn qua `TRIPMIND_DB`; không commit file database.
- Giao diện hiện tạo/lưu/sửa chuyến đi vào `tripmind_trips` trong localStorage. `api.saveTrip` có sẵn nhưng màn hình tạo chuyến đi chưa gọi hàm đó. Chuyến đi chưa đồng bộ giữa máy hoặc cô lập theo tài khoản trên cùng trình duyệt. Không dùng dữ liệu thật nhạy cảm cho demo dùng chung.
- Checklist và ngân sách mới cũng lưu localStorage theo chuyến đi. Xóa dữ liệu trình duyệt sẽ mất các bản lưu này.
- Đăng ký/đăng nhập đi qua API. Tên hiển thị ở hồ sơ và yêu thích đang lưu local. API ưu tiên hoạt động có kiểm tra quyền sở hữu, nhưng các ID hoạt động tự sinh trên frontend không có trong database.
- AI là mock phía API hoặc fallback phía giao diện. Chưa tích hợp Firebase, LLM hoặc dịch vụ đặt phòng/thanh toán thật.
- Xuất JSON tải thông tin lịch trình, các ngày và checklist; chưa có chức năng nhập lại JSON. Chỉ chia sẻ file với người phù hợp vì có thể chứa ghi chú/địa điểm cá nhân. In lịch trình hiển thị tất cả các ngày, dùng “Save as PDF” trong hộp thoại in nếu cần.

## Kiểm tra trước khi gửi pull request

```cmd
cd /d D:\TripMindAI\apps\web
npm.cmd test
npm.cmd run build
```

Nếu thay backend:

```cmd
cd /d D:\TripMindAI\apps\api
.\.venv313\Scripts\python.exe -m pytest
```

Test backend dùng database tạm. CI chạy backend và frontend; thao tác trình duyệt vẫn cần kiểm tra thủ công: tìm không dấu, đổi trạng thái lọc, đánh dấu hành lý rồi reload, giảm ngân sách gây vượt chi, xuất JSON đủ ngày và mở bản in.

## Backlog đề xuất từ 17/11/2026

Đây là đề xuất, chưa gán người phụ trách hoặc đánh dấu hoàn thành.

| Ưu tiên | Task | Tiêu chí hoàn thành | Phụ thuộc |
| --- | --- | --- | --- |
| P0 | Đồng bộ chuyến đi qua API | Tạo/lưu/đọc/sửa/xóa qua SQLite, tải lại trên trình duyệt khác còn dữ liệu | Thống nhất schema Trip giữa React và API |
| P0 | Tách dữ liệu theo tài khoản | Đổi tài khoản không nhìn thấy lịch trình/yêu thích người trước; có test quyền sở hữu | Đồng bộ API và chính sách di chuyển localStorage |
| P1 | Hồ sơ thật | Lấy/cập nhật tên và sở thích qua API, không tự tạo user ID ở frontend | Endpoint `/auth/me` và schema hồ sơ |
| P1 | Kiểm thử luồng trình duyệt | Đăng nhập → tạo → lưu → chỉnh → đăng xuất bằng dữ liệu cô lập | Đồng bộ API |
| P2 | LLM thật | Cấu hình key phía server, kiểm tra schema trả về, thông báo fallback rõ ràng | Duyệt dịch vụ và chi phí |

## Cách cập nhật mỗi thứ Ba

Tạo nhánh riêng cho task; thống nhất người phụ trách trước khi hai người sửa cùng màn hình. Dùng mẫu `.github/ISSUE_TEMPLATE/weekly-task.md`, điền mục tiêu, tiêu chí nghiệm thu và phần việc còn vướng. Sau khi kiểm tra, cập nhật `docs/weekly-progress.md` kèm PR/commit thật. Các commit tiếp theo dùng thời gian thực.
