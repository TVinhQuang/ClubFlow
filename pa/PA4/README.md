# PA4 · Backend Express

Mã ứng dụng dùng chung nằm trong [src/](../../src/README.md). Nhóm lưu AI log và bản tự chấm PA4 ở thư mục này trong quá trình phát triển. Xem [quy cách nhánh nộp](../../README.md#nhánh-nộp) khi chuẩn bị bản chấm.

## Mốc bàn giao đầu tiên của Quang

Thành và Cường có thể lấy seed, API chiến dịch R1 và cấu hình phỏng vấn C4 từ nhánh `pa4/backend`. Khi nâng cấp cơ sở dữ liệu đã có, chạy `npm run migrate` từ `src/server/`. Cường dùng `GET /api/campaigns/current/interview-setup` với tài khoản Executive để lấy đúng phòng, khung giờ và vị trí từ bản nháp. [Hướng dẫn backend](../../src/BACKEND.md)

Mục tiêu là để Thành và Cường có thể đăng nhập vào Express bằng tài khoản đúng vai trò và chạy test trên cùng dữ liệu ban đầu. Nhóm lưu các prompt thực tế theo thứ tự trong [brief.md](brief.md).

Mốc `cde3f69` trên `pa4/backend` đã xanh cả Express/PostgreSQL 17 và mock. Thành có thể kiểm tra nộp hồ sơ lúc 22:00 ngày 30/11 và từ chối lúc 22:01. Cường có thể dùng cùng đồng hồ cho xác nhận lịch và đánh giá. Ca đã xanh của C10 kiểm tra `canAssess` trên một lịch xác nhận dựng sẵn. Bước ghi đánh giá thực tế vẫn thuộc phần tích hợp của Cường. [Hợp đồng đồng hồ](../../src/docs/api/00-demo-clock.md) · [CI của mốc bàn giao](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238)

| Dữ liệu | Đã có trong PA3 | Dự kiến cho lần seed PA4 đầu tiên |
| --- | --- | --- |
| Tài khoản và hồ sơ | Bốn tài khoản demo. Student A có A01 (Content) và A02 (Communications). Seed PA3 kết thúc ở A08. | Quang đã chốt A09 cho `studentB` ở Content, trạng thái `rejected`. A01 có ghi chú chỉ Executive được đọc. Hồ sơ mới đầu tiên nhận A10 tự động. Xem [hướng dẫn seed và ghi chú chính xác](../../src/BACKEND.md). |
| Dữ liệu xếp lịch | Campaign `campaign-media-2026`, interviewer `iv-content` và `iv-comms`, phòng `room-i23` và `room-i24`, khung giờ `slot-am1` và `slot-am2`. | Giữ ID trong [hợp đồng cấu hình phỏng vấn](../../src/docs/api/03-interview-setup.md) để Cường dùng ngay trong test lịch. |
| Thời gian demo | Ngày mở đầu của kịch bản là trưa 30/11/2026 theo giờ Việt Nam. | Giá trị khởi đầu trong `.env.example` phải tái hiện được cả lúc nhận hồ sơ và bước chuyển qua hạn chót theo [hợp đồng đồng hồ](../../src/docs/api/00-demo-clock.md). |

Thứ tự triển khai là cập nhật hợp đồng và mục `Changes`, lưu quy ước backend, rồi viết và commit test đỏ trước code. Mốc bàn giao đạt khi seed hai lần cho cùng dữ liệu, cả năm tài khoản đăng nhập được qua `POST /api/auth/login`, và mật khẩu sai trả `401`. Quang thiết lập CI cho các kiểm tra sẵn có ngay từ đầu; bổ sung các lệnh format, lint và test backend khi Thành và Cường bàn giao.

Trong cùng đợt làm seed và đăng nhập, Quang lưu commit test đỏ và commit sửa, rồi ghi lần chạy vào [HARNESS của PA5](../PA5/HARNESS.md). Nếu test phát hiện lỗi do AI tạo, người thấy lỗi ghi tên test, kết quả mong đợi và kết quả thực tế khi còn đủ ngữ cảnh. AI log ghi rõ quyết định giữ, sửa hay loại bỏ thay đổi.
