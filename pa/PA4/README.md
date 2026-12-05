# PA4 · Backend Express

Mã ứng dụng dùng chung nằm trong [src/](../../src/README.md). Nhóm lưu AI log và bản tự chấm PA4 ở thư mục này trong quá trình phát triển. Xem [quy cách nhánh nộp](../../README.md#nhánh-nộp) khi chuẩn bị bản chấm.

## Bàn giao phần Quang cho Thành và Cường

Lấy nhánh `origin/pa4/backend` làm nền. Nếu đã có nhánh làm việc riêng, chạy `git fetch origin` rồi tích hợp `origin/pa4/backend` trên nhánh đó. Từ `src/`, chạy `npm test` để kiểm mock. Bộ test Express dùng PostgreSQL 17 riêng cho kiểm thử, tự tạo schema và seed. Xem lệnh cài, biến môi trường, tài khoản demo và cách chạy từng test trong [BACKEND.md](../../src/BACKEND.md).

| Người nhận | Việc đầu tiên trên nhánh của mình | Điều kiện bàn giao tiếp |
| --- | --- | --- |
| **Thành** | Từ seed 9 hồ sơ, đăng nhập Student A và Student B. Dùng A01/A02 để kiểm hai vị trí độc lập, A09 để kiểm quyền sở hữu, A10 để kiểm cấp ID. Viết test HTTP cho phần còn lại của C5–C7 và C11 theo [hợp đồng hồ sơ](../../src/docs/api/04-applications.md), [kết quả](../../src/docs/api/08-outcomes.md) và [thông báo](../../src/docs/api/09-notifications.md). | Chuyển danh sách đã lọt vòng CV cho Cường theo `applicationId`. Kiểm quyền ghi chú/CV, CSV và thông báo. Khi format và lint chạy được từ checkout sạch, cập nhật workflow và bảng lệnh [HARNESS](../PA5/HARNESS.md) trong cùng commit. |
| **Cường** | Đọc `settings` từ C4. Dùng danh sách Shortlisted của Thành để viết test sinh, sửa, xác nhận lịch và ghi đánh giá theo [hợp đồng lịch](../../src/docs/api/06-schedule.md) và [phỏng vấn](../../src/docs/api/07-interviews.md). | Ghi lịch và cờ `confirmed` trong cùng transaction. Kiểm C3/C4 trả `409 LOCKED` sau khi C9 xác nhận thật, rồi trả kết quả đánh giá theo `applicationId` cho Thành nối C11. Ghi lỗi và commit sửa vào HARNESS. |

Hai bạn có thể bắt đầu song song từ seed. Ba bên cùng chạy C1–C11 trên Express sau khi ghép phần lịch và kết quả. Tag `final`, ảnh CI, transcript từ checkout sạch và điểm tự chấm thuộc bước chốt của cả nhóm.

Quang có thể kiểm một lượt ở bước 8 của CI. Chromium đã kiểm bản nháp chỉ Executive thấy, công bố ra trang công khai, lưu cấu hình 30 phút và đăng nhập lại sau khi Express đổi khóa. Bản công bố và thời lượng đã lưu đều còn nguyên sau restart. [CI bàn giao C1–C4](https://github.com/TVinhQuang/ClubFlow/actions/runs/47540522034/job/145737526201)

Thành và Cường có thể lấy seed, API chiến dịch R1 và cấu hình phỏng vấn C4 từ nhánh `pa4/backend`. Khi nâng cấp cơ sở dữ liệu đã có, chạy `npm run migrate` từ `src/server/`. Cường dùng `GET /api/campaigns/current/interview-setup` với tài khoản Executive để lấy đúng phòng, khung giờ và vị trí từ bản nháp. [Hướng dẫn backend](../../src/BACKEND.md)

Nhóm lưu các yêu cầu thực tế và quyết định về seed, đồng hồ và phạm vi bàn giao theo thứ tự trong [brief.md](brief.md).

Mốc `cde3f69` trên `pa4/backend` đã xanh cả Express/PostgreSQL 17 và mock. Thành có thể kiểm tra nộp hồ sơ lúc 22:00 ngày 30/11 và từ chối lúc 22:01. Cường có thể dùng cùng đồng hồ cho xác nhận lịch và đánh giá. Ca đã xanh của C10 kiểm tra `canAssess` trên một lịch xác nhận dựng sẵn. Bước ghi đánh giá thực tế vẫn thuộc phần tích hợp của Cường. [Hợp đồng đồng hồ](../../src/docs/api/00-demo-clock.md) · [CI của mốc bàn giao](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238)

| Dữ liệu | Đã có trong PA3 | Seed và hợp đồng PA4 đã bàn giao |
| --- | --- | --- |
| Tài khoản và hồ sơ | Bốn tài khoản demo. Student A có A01 (Content) và A02 (Communications). Seed PA3 kết thúc ở A08. | Quang đã chốt A09 cho `studentB` ở Content, trạng thái `rejected`. A01 có ghi chú chỉ Executive được đọc. Hồ sơ mới đầu tiên nhận A10 tự động. Xem [hướng dẫn seed và ghi chú chính xác](../../src/BACKEND.md). |
| Dữ liệu xếp lịch | Campaign `campaign-media-2026`, interviewer `iv-content` và `iv-comms`, phòng `room-i23` và `room-i24`, khung giờ `slot-am1` và `slot-am2`. | Giữ ID trong [hợp đồng cấu hình phỏng vấn](../../src/docs/api/03-interview-setup.md) để Cường dùng ngay trong test lịch. |
| Thời gian demo | Ngày mở đầu của kịch bản là trưa 30/11/2026 theo giờ Việt Nam. | Giá trị khởi đầu trong `.env.example` phải tái hiện được cả lúc nhận hồ sơ và bước chuyển qua hạn chót theo [hợp đồng đồng hồ](../../src/docs/api/00-demo-clock.md). |

Seed đã chạy hai lần trên PostgreSQL 17. Cả năm tài khoản đăng nhập được qua `POST /api/auth/login` và mật khẩu sai trả `401`. Khi thêm quy tắc mới, cập nhật ví dụ và `Changes` nếu API đổi, commit test đỏ trước code, rồi ghi lần chạy và quyết định của người phụ trách vào hồ sơ PA4/PA5. [Bằng chứng seed và quy trình](../PA5/HARNESS.md)
