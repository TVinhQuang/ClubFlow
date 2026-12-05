# Tài liệu theo PA

Khi làm PA nào, tạo và cập nhật `AI-LOG.md` và `SELF_ASSESSMENT_REPORT.md` trực tiếp trong thư mục của PA đó. Ví dụ, khi làm PA4, dùng `pa/PA4/AI-LOG.md` và `pa/PA4/SELF_ASSESSMENT_REPORT.md`. Thư mục `src/` dùng chung cho mã nguồn của các PA.

## Làm PA5 trong từng thay đổi PA4

- Khi cách API trả lời cần thay đổi, cập nhật ví dụ và mục `## Changes`, rồi commit hợp đồng trước code. Với mỗi quy tắc, chạy test HTTP mới, kiểm tra nó thất bại đúng lý do và commit test đó trước phần sửa. Sau mỗi lần giao việc cho AI, đọc diff của test và hợp đồng để phát hiện thay đổi ngoài yêu cầu.
- Trong lúc làm, ghi yêu cầu và quyết định giữ, sửa hoặc loại bỏ đề xuất của AI vào log của PA đang làm. Khi một phép kiểm tra bắt được lỗi, ghi vào `pa/PA5/HARNESS.md` tên phép kiểm tra, commit lỗi hoặc link CI nếu có, commit sửa và quy ước nhóm rút ra. Ghi ai thực hiện các quyết định cần con người xác nhận.
- Từ `src/`, chạy `npm test` cho bộ mock và hợp đồng PA3. CI chạy cùng lệnh trên mỗi push. Khi thêm lệnh kiểm tra định dạng, lint hay test Express, cập nhật workflow và bảng lệnh trong `HARNESS.md` cùng đợt.
- Từ `src/server/`, chạy `npm test` với `DATABASE_URL` trỏ tới PostgreSQL thử nghiệm. Khi kiểm một khóa ngoại, chỉ đổi một cột của một hồ sơ mỗi lần và xác nhận mã PostgreSQL `23503`. Đổi hàng loạt có thể đồng thời vi phạm ràng buộc duy nhất của cặp ứng viên–vị trí.

## Phạm vi và nguồn yêu cầu

- Gốc ứng dụng là `src/` trên nhánh phát triển và là gốc repo trên nhánh nộp. Đọc phân công trong `README.md`, quy ước giao diện của `pa/PA3/AGENTS.md`, `pa/PA4/README.md` và hợp đồng liên quan trong `src/docs/api/`.
- Đối chiếu rubric PA4, rubric PA5, bản mới nhất của `pa/PA4/ClubFlow-final-project-brief.pdf`, hướng dẫn contract-check và mẫu AI log, tự chấm. Nếu thiếu nguồn quyết định một yêu cầu hoặc các nguồn mâu thuẫn, hỏi nhóm trước khi làm phần chịu ảnh hưởng. Ghi link và nội dung quyết định của product owner thực sự dùng vào `BACKEND.md`. Theo brief, câu trả lời sau 04/12/2026 áp dụng từ mốc sau, trừ quyết định khác của giảng viên.
- Giữ React/Vite, giao diện tiếng Việt có responsive, đường dẫn tương đối `/api`, kiểm tra vai trò và validation dùng chung. Tập trung C1–C11 cho một CLB, một đợt tuyển đang hoạt động và một ngày phỏng vấn.

## Backend, dữ liệu và quyền truy cập

- Dùng Node 22, Express, PostgreSQL 17 qua `pg`, `crypto.scrypt`, JWT HS256 và Multer. Tách route, middleware, truy cập dữ liệu và cấu hình môi trường. Tập trung đọc biến môi trường tại một module. Commit lockfile và `server/src/schema.sql`. Thay đổi schema qua migration đã ghi trong `BACKEND.md`; dùng `npm run migrate` cho DB hiện có. Cài được bằng `npm ci --ignore-scripts`; server và test chạy offline.
- Liệt kê các biến server thực sự đọc trong `server/.env.example`: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `UPLOAD_DIR`, `APP_TODAY` cho mốc bắt đầu của đồng hồ demo, và `CORS_ORIGIN` nếu triển khai CORS. Dùng placeholder cho bí mật; bảo toàn kịch bản thời gian của hợp đồng. Chỉ kết nối DB qua `DATABASE_URL`. Dùng PostgreSQL cục bộ hoặc service test, không commit dữ liệu DB, thông tin xác thực hay `.env`.
- Seed lặp lại được cho `exec`, `studentA`, `studentB`, `int-content`, `int-comms`. Giữ A01–A08, A09 của Student B ở trạng thái rejected và bộ sinh ID cho A10 tiếp theo. Giữ ghi chú A01 chính xác như `BACKEND.md`, các khóa ngoại và mốc thời gian demo.
- Thực thi R1–R8, S1–S5 trên server. Kiểm body, path, query và danh sách trường được phép. Dùng tham số truy vấn và danh sách sort/filter cho phép. Trả đúng error shape, không lộ stack. Cùng origin qua proxy là mặc định; nếu cần CORS chỉ cho phép origin cấu hình. Mật khẩu phải băm. Thiếu `JWT_SECRET` phải dừng. Kiểm chữ ký, thuật toán và hạn JWT tối đa 24 giờ; lấy vai trò từ token và kiểm quyền với từng tài nguyên.
- Chỉ Executive được thấy ghi chú sàng lọc. CV phải là PDF tối đa 5 MB có chữ ký `%PDF-`; server sinh tên lưu trong `UPLOAD_DIR` ngoài `server/src/`, dọn tệp bị từ chối và kiểm quyền trước khi tải. Dùng dữ liệu giả cho test và prompt; không đưa bí mật, dữ liệu cá nhân hoặc CV thật vào prompt hay seed.
- Xử lý theo từng application ID. Kiểm lịch rảnh, xung đột và khóa sau xác nhận trong giao dịch; duy trì luồng đánh giá và công bố kết quả đúng vai trò. Giao diện hiển thị lý do từ server và đưa người dùng về đăng nhập kèm thông báo khi phiên hết hạn (401).

## Test và các bước do thành viên thực hiện

1. Trước thay đổi liên module, thống nhất với người phụ trách. Nếu API đổi, sửa ví dụ, bảng tài khoản demo liên quan và `## Changes` rồi commit hợp đồng trước.
2. Viết test HTTP thật trong `server/test/`. Tên tiếng Anh, bắt đầu bằng ID R/S khi kiểm quy tắc đó. Trong cùng test có yêu cầu thành công và bị từ chối nếu việc endpoint chưa tồn tại cũng có thể cho kết quả mong đợi. Test tự tạo trạng thái cần thiết trên DB thử nghiệm trống. Chạy và xác nhận nguyên nhân đỏ. Đưa diff và kết quả cho thành viên xem và commit test trước khi giao AI sửa code.
3. Sau mỗi yêu cầu, thành viên xem diff test, contract, seed, kể cả file mới. Từ gốc nhánh phát triển dùng `git status --short`, `git diff HEAD -- src/server/test src/docs/api src/server/src/seed.mjs src/mock/data src/shared/demo-seed.mjs` và mở từng file chưa được Git theo dõi. Nếu kết quả lệch hợp đồng, giải thích và xử lý theo nguồn yêu cầu. Giữ nguyên tiêu chí kiểm tra, không dùng `.skip`, `.only`, `todo` hay sửa seed chỉ để test xanh.
4. Để thành viên duyệt diff và thực hiện các commit riêng trước yêu cầu kế tiếp. Thành viên phụ trách duyệt và thực hiện push, tag, reset/migrate DB dùng chung, tải CV thật, xác nhận lịch hoặc công bố kết quả thật. Test tự động dùng DB dùng một lần và dữ liệu giả. Ghi rõ ai đã làm việc nào.

## Lệnh nghiệm thu và hồ sơ bàn giao

- Từ gốc ứng dụng, chạy `npm --prefix server ci --ignore-scripts`, `npm --prefix client ci`, rồi `npm --prefix server test` trên DB test trống (≤5 phút). Trên DB demo riêng, chạy `npm --prefix server run seed` hai lần, `npm --prefix server start` (sẵn sàng ≤30 giây) và `npm run build`.
- Kiểm từng file hợp đồng độc lập: dừng server test, seed lại, khởi động lại rồi chạy `node checks/contract-check.mjs --base http://localhost:3001 --only <file.md>`. Dữ liệu bổ sung phải tạo được bằng API như file mô tả. Chạy C1–C11 bằng frontend nối Express và kiểm dữ liệu sau khi restart không seed. Bộ mock bổ sung cho kiểm tra trên Express.
- CI chạy `npm test` ở gốc ứng dụng và trong `server/`, với PostgreSQL 17 và hai lần seed trên mỗi push. Khi đưa `npm run format:check` và `npm run lint` vào dùng, cập nhật workflow và HARNESS cùng commit. Lưu kết quả đỏ/xanh quan sát được cho từng gate. Không tạo bằng chứng giả hoặc che lỗi.
- Tài liệu chấm viết bằng tiếng Anh. `BACKEND.md` ánh xạ từng R1–R8 và S1–S5 tới file thực thi, tên test và request/lệnh chạy lại. Brief lưu yêu cầu thật. Mỗi entry log có ngày, Tool, Asked for, Kept, Changed, Rejected, By hand. Giữ nguyên văn AI log của các lần nộp trước khi tạo log tích lũy. HARNESS cần ít nhất ba sự cố có bằng chứng ở ít nhất hai mốc, trong đó có ít nhất một sự cố do kiểm tra tự động phát hiện; truy ít nhất hai quy ước về sự cố hoặc entry log.
- PA4 và PA5 chốt cùng bản build đã kiểm. Đặt tài liệu nộp ở gốc theo từng rubric, giữ `client/dist/` mới và thư mục ẩn `.git/`; loại `node_modules/`, `.env` và CV tải lên. Thành viên tạo tag `final` cho PA5. Từ checkout sạch, thu `checks/gates-final.txt` và ảnh CI thật `checks/ci-runs.png`. Chỉ tự chấm phần đã kiểm chứng.
