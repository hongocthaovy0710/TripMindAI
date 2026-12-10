# Tiến độ theo tuần và bàn giao TripMind AI

## Tuần 07–13/12/2026 — Hoàn thiện tìm địa điểm và kiểm thử

- Từ khóa và bộ lọc trang Khám phá được khôi phục từ URL. Lọc theo chi phí tối đa chỉ hiển thị địa điểm có giá đã biết.
- Khi yêu cầu tìm kiếm quá thời gian chờ, ứng dụng thử dùng bộ sưu tập cục bộ. Truy vấn khác vẫn có thể tải lại bộ sưu tập sau một lỗi tải tạm thời.
- Commit `ef53e26` cập nhật giao diện, cho phép sửa và chuyển hoạt động giữa các ngày, lưu ghi chú chuyến đi và xuất lịch khởi hành dạng ICS.
- Ngày 10/12, phiên bản `ef53e26` đạt 28 bài kiểm thử frontend, build production thành công và đạt 67 bài kiểm thử backend. Đã kiểm tra API qua frontend proxy và gọi trực tiếp endpoint tìm kiếm. Thao tác và bố cục trên trình duyệt chưa được xác minh trong đợt này.

## Tuần 30/11–06/12/2026 — Ghi nhận tiến độ hồi tố

- Lịch sử Git hiện có chưa ghi nhận commit trong tuần này. Chưa có bằng chứng để xác nhận hạng mục nào đã hoàn thành trong khoảng thời gian này.
- Mốc tiếp theo có bằng chứng là ngày 10/12/2026. Commit `ed58a43` bàn giao tìm địa điểm từ nhiều nguồn, kiểm tra tọa độ, dữ liệu dự phòng và ghi công ảnh. Chi tiết trong [hướng dẫn nguồn dữ liệu](place-discovery.md).

## Tuần 23–29/11/2026 — Ghi nhận tiến độ hồi tố

- Lịch sử Git hiện có chưa ghi nhận commit trong tuần này. Chưa có bằng chứng để xác nhận hạng mục nào đã hoàn thành trong khoảng thời gian này.
- Mốc trước đó có bằng chứng là ngày 16/11/2026. Commit `6e5f4b9` ghi nhận giao diện lịch trình, ảnh địa điểm và gợi ý theo điểm đến. Chi tiết trong [ghi chú cập nhật giao diện](ui-refresh.md).

## Cập nhật thực tế 16/11/2026 — Giao diện và gợi ý lịch trình

Đã cập nhật Navbar, responsive và bộ ảnh; thiết kế lại kết quả lịch trình với ảnh hoạt động, gợi ý lưu trú/ăn uống/điểm chơi/thuê xe theo điểm đến. Xem [chi tiết và kiểm tra](ui-refresh.md). Các thay đổi của đợt này dùng ngày thực tế, tách với bốn mốc hồi tố bên dưới.

## Mốc kế hoạch 22/09/2026 — Chuyển từ thiết kế sang triển khai

Ghi chú bổ sung ngày 10/12/2026. Lịch sử Git ghi nhận tài liệu Chương 4 ngày 15/09 và tài liệu kiến trúc, cơ sở dữ liệu, API cùng bản ứng dụng full-stack ngày 29/09. Mốc 22/09 dùng để theo dõi phần chuyển tiếp giữa hai đợt. Các việc thuộc mốc này gồm chốt luồng tạo và lưu lịch trình, đối chiếu mô hình dữ liệu với API và chuẩn bị tích hợp frontend/backend. Ngày hoàn thành từng việc trong tuần 22/09 chưa được xác nhận.

Các mốc 20/10–10/11 được bổ sung hồi tố ngày 16/11/2026 theo lịch thứ Ba do chủ dự án yêu cầu. Ngày author và committer của bốn commit được đặt theo mốc kế hoạch; đây không phải bằng chứng công việc đã diễn ra trong các tuần đó. Lịch sử có sẵn được giữ nguyên, bao gồm commit ngày 08/11/2026, nên ngày commit có thể không tăng dần theo quan hệ cha/con.

## Mốc 20/10/2026 — Tìm và sắp xếp chuyến đi

- Hoàn thành tìm điểm đến có/không dấu tiếng Việt, kết hợp lọc trạng thái.
- Có thứ tự mới nhất, ngân sách tăng dần và tên điểm đến; hiển thị số kết quả và xóa bộ lọc.
- Kiểm tra: `cd apps/web`, `npm test`, `npm run build`. Thử tìm `da nang` và chuyển trạng thái trên trang Chuyến đi.
- Tiếp theo: lưu checklist theo từng chuyến đi.

## Lưu trữ hiện tại

Giao diện lưu chuyến đi và yêu thích trong localStorage của trình duyệt. API có SQLite (`apps/api/tripmind/tripmind.db`) nhưng thao tác lưu chuyến đi trên giao diện chưa gọi API lưu. Dữ liệu chưa đồng bộ giữa thiết bị hoặc tách theo tài khoản trên cùng trình duyệt. AI đang là mock/fallback, chưa có Firebase hoặc LLM thật.

## Mốc 27/10/2026 — Checklist hành lý theo chuyến đi

- Lưu trạng thái đã chuẩn bị vào dữ liệu chuyến đi trong localStorage; tải lại trang vẫn giữ.
- Có thêm, xóa vật dụng; chuyến đi cũ nhận checklist mặc định chưa đánh dấu.
- Kiểm tra: `npm test`, `npm run build`; đánh dấu một vật dụng, tải lại trang và đối chiếu một chuyến đi khác.
- Tiếp theo: chỉnh ngân sách và cảnh báo vượt chi phí.

## Mốc 03/11/2026 — Ngân sách và cảnh báo chi phí

- Chỉnh ngân sách chuyến đi, lưu cùng chuyến đi trong localStorage.
- Hiển thị phần trăm thực kể cả trên 100%; cảnh báo dựa trên số tiền, kể cả vượt ít đến mức phần trăm làm tròn vẫn là 100%.
- Tính lại tổng từ hoạt động khi lưu/cập nhật; chi phí bằng 0 được giữ nguyên; chặn chi phí âm và tên chỉ chứa khoảng trắng khi thêm hoạt động.
- Kiểm tra: `npm test`, `npm run build`; giảm ngân sách xuống thấp hơn tổng hoạt động, thêm/xóa hoạt động rồi tải lại.
- Tiếp theo: xuất lịch trình và chuẩn bị tài liệu cho thành viên mới.

## Mốc 10/11/2026 — Xuất lịch trình và bàn giao

- Tải lịch trình JSON có phiên bản schema, đầy đủ các ngày và checklist; loại bỏ ID nội bộ và dữ liệu tài khoản khỏi file xuất.
- Bản in hiển thị tất cả các ngày thay vì chỉ ngày đang chọn; ẩn điều hướng và nút thao tác.
- Có hướng dẫn thành viên mới, giới hạn lưu trữ, backlog có tiêu chí nghiệm thu và mẫu issue tuần.
- CI bổ sung kiểm thử và build frontend. Kiểm tra local: `npm test`, `npm run build`; tải JSON và xem bản in từ trang chi tiết.
- Tiếp theo: ưu tiên đồng bộ API và cô lập dữ liệu tài khoản theo [backlog bàn giao](team-onboarding.md).

## Kết quả kiểm tra thực tế ngày 16/11/2026

- Node.js 26.13.0: `npm test` đạt 7/7 bài kiểm thử (tìm không dấu/lọc/sắp xếp, checklist mặc định độc lập, biên ngân sách và tổng hoạt động, JSON đủ ngày và loại bỏ ID nội bộ, tên file xuất).
- `npm run build` đạt, gồm kiểm tra TypeScript và bản production Vite. `git diff --check` không có lỗi whitespace.
- Browser access host không khả dụng trong phiên làm việc, nên chưa kiểm chứng UI trực tiếp, tải file, bản in và bố cục mobile. Thực hiện checklist thủ công trong tài liệu bàn giao trước khi phát hành.
- Không thay backend trong đợt này; chưa chạy lại bộ pytest. Các chức năng mới vẫn lưu localStorage theo kiến trúc giao diện hiện có.
