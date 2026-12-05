# ClubFlow

Nhóm phát triển ClubFlow trong [src/](src/README.md). Mỗi mốc học phần có một thư mục hồ sơ riêng. AI log và báo cáo tự chấm được cập nhật trực tiếp trong thư mục của mốc đang làm.

## Thành viên và phân công dự kiến cho PA4–PA5

| Thành viên | MSSV | PA4 · Backend Express | PA5 · Kiểm tra và hồ sơ AI |
| --- | --- | --- | --- |
| Trần Vinh Quang | 24127523 | Nền tảng Express, database và seed 5 tài khoản, JWT, chiến dịch và cấu hình phỏng vấn (C1–C4). Phụ trách R1 và S1–S3. | Thiết lập GitHub Actions chạy các lệnh của nhóm trên mỗi push. Ghi lịch sử thay đổi quy ước, giữ bằng chứng các lần CI chạy và phối hợp chốt bản demo. |
| Lê Tấn Thành | 24127540 | Nộp và duyệt hồ sơ, upload và đọc CV, kết quả và thông báo (C5–C7, C11). Phụ trách R2–R4, S4–S5 và phần công bố kết quả của R8. | Thiết lập lệnh kiểm tra định dạng và lint. Đối chiếu AI log tích lũy với bản đã nộp, tổng hợp những thao tác do thành viên trực tiếp quyết định và thực hiện. |
| Nguyễn Thái Cường | 24127336 | Sinh, sửa và xác nhận lịch, xử lý xung đột, đánh giá phỏng vấn (C8–C10). Phụ trách R5–R7, phần đánh giá của R8 và quyền interviewer trong S4. | Phụ trách lệnh chạy test, tổng hợp các lỗi có bằng chứng và commit sửa. Chạy lại các lệnh trên bản sao sạch của tag `final` để lấy kết quả cho `checks/gates-final.txt`. |

Quang bàn giao tài khoản, khung giờ, phòng và phân công interviewer. Thành bàn giao danh sách hồ sơ Shortlisted theo `applicationId`. Cường trả lịch đã xác nhận và đánh giá theo cùng ID để Thành hiển thị kết quả. Khi xác nhận lịch thành công, cả ba phần cùng áp dụng trạng thái khóa.

Mỗi người tự commit test đỏ trước phần code làm test xanh, ghi AI log khi làm và bổ sung bằng chứng cho các dòng mình phụ trách trong `BACKEND.md` và `HARNESS.md`.

## Hồ sơ theo mốc

| Mốc | Hồ sơ của nhóm |
| --- | --- |
| [PA1](pa/PA1/) | Đề xuất ban đầu và wireframe |
| [PA2](pa/PA2/) | Prototype, AI log và báo cáo tự chấm |
| [PA3](pa/PA3/) | Frontend React, brief và hồ sơ bàn giao |
| [PA4](pa/PA4/) | Backend Express và bằng chứng kiểm thử |
| [PA5](pa/PA5/) | Quy trình kiểm tra, AI log và báo cáo tự chấm |

## Phát triển

Từ gốc repo, chạy `cd src`. Xem [hướng dẫn chạy ứng dụng](src/README.md) và [hợp đồng API](src/docs/api/README.md). Git theo dõi lịch sử của cả mã và tài liệu. Các ZIP đã nộp, cache kiểm thử và bản tải về của giáo trình được giữ trên máy.

## Nhánh nộp

| Nhánh | Bố cục khi chốt bài |
| --- | --- |
| `submit/pa4` | Nội dung ứng dụng ở gốc repo cùng `BACKEND.md`, `brief.md`, quy ước backend, log tích lũy đến PA4 và báo cáo tự chấm 10 tiêu chí. |
| `submit/pa5` | Cùng bản build dùng cho demo PA6, quy ước dự án, workflow CI, `HARNESS.md`, bằng chứng trong `checks/`, log cả dự án và báo cáo tự chấm 6 tiêu chí. |

Khi chuẩn bị nộp, lấy cùng commit phát triển đã kiểm tra cho cả hai nhánh. Trên nhánh nộp, `client/`, `server/` và `docs/api/` nằm ngay ở gốc. Giữ các mục AI log đã nộp và nối tiếp theo thứ tự. Build lại `client/dist/` cho bản nộp. Đặt tag `final` trên commit demo PA5 khi nhóm chốt bản build.
