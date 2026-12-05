# Tài liệu theo PA

Khi làm PA nào, tạo và cập nhật `AI-LOG.md` và `SELF_ASSESSMENT_REPORT.md` trực tiếp trong thư mục của PA đó. Ví dụ, khi làm PA4, dùng `pa/PA4/AI-LOG.md` và `pa/PA4/SELF_ASSESSMENT_REPORT.md`. Thư mục `src/` dùng chung cho mã nguồn của các PA.

## Làm PA5 trong từng thay đổi PA4

- Khi cách API trả lời cần thay đổi, cập nhật ví dụ và mục `## Changes`, rồi commit hợp đồng trước code. Với mỗi quy tắc, chạy test HTTP mới, kiểm tra nó thất bại đúng lý do và commit test đó trước phần sửa. Sau mỗi lần giao việc cho AI, đọc diff của test và hợp đồng để phát hiện thay đổi ngoài yêu cầu.
- Trong lúc làm, ghi yêu cầu và quyết định giữ, sửa hoặc loại bỏ đề xuất của AI vào log của PA đang làm. Khi một phép kiểm tra bắt được lỗi, ghi vào `pa/PA5/HARNESS.md` tên phép kiểm tra, commit lỗi hoặc link CI nếu có, commit sửa và quy ước nhóm rút ra. Ghi ai thực hiện các quyết định cần con người xác nhận.
- Từ `src/`, chạy `npm test` cho bộ mock và hợp đồng PA3. CI chạy cùng lệnh trên mỗi push. Khi thêm lệnh kiểm tra định dạng, lint hay test Express, cập nhật workflow và bảng lệnh trong `HARNESS.md` cùng đợt.
