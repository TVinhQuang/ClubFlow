# Quy ước phát triển ClubFlow

Quy ước của nhóm khi thực hiện PA3. Quang phụ trách nền tảng chung và C1–C4, Thành phụ trách C5–C7 và C11, Cường phụ trách C8–C10. Dùng danh tính Git của người thực sự đóng góp và ghi yêu cầu, kết quả quan sát được vào [AI-LOG.md](AI-LOG.md) trong quá trình làm.

## 1. Phát triển tiếp trên giao diện hiện có

- Trước khi thêm màn hình, mở trang gần nhất của cùng vai trò và dùng trang đó làm mẫu. Giữ bố cục, header, điều hướng theo vai trò, thanh bước của Ban điều hành và cách trình bày biểu mẫu đang dùng. Bản React hiện tại là mốc đối chiếu. Có thể tra giao diện PA2 ở commit `b297635`.
- Dùng lại component trong [client/src/shared/](../../src/client/src/shared/) và các biến CSS, font Inter cục bộ, màu, khoảng cách, kiểu nút và thẻ trong [client/src/design/](../../src/client/src/design/). Giữ nội dung tiếng Việt và cả hai giao diện sáng, tối. Chỉ thay đổi thiết kế dùng chung khi nhiệm vụ yêu cầu.
- Dùng React, Vite, BrowserRouter, liên kết của router, CSS cục bộ và điều khiển biểu mẫu HTML. Mỗi trang có một `h1`. Mỗi ô nhập có nhãn nhìn thấy được và liên kết với thông báo lỗi của chính ô đó. Nút độc lập trên điện thoại có vùng bấm ít nhất 44 px. Trao đổi với nhóm trước khi thêm thư viện.
- Dùng `Guard` chung cho trang theo vai trò. Khi mở URL được bảo vệ, người chưa đăng nhập đi qua trang đăng nhập rồi quay lại đúng URL nếu có quyền, kể cả phần query. Người sai vai trò về trang chủ của mình. Kiểm tra cả khi mở link trực tiếp và khi tải lại.

## 2. Viết code và test theo API đã chốt

- Tra phương thức, đường dẫn và quyền truy cập trong [danh mục API](../../src/docs/api/README.md), rồi đọc file tài nguyên được liên kết. Client, mock, dữ liệu mẫu và test đều phải khớp với cùng đặc tả về tham số, header, kiểu và tên trường, mã trạng thái, nội dung trả về và cấu trúc lỗi.
- Khi viết test, lấy request và kết quả mong đợi từ ví dụ trong đặc tả. Kiểm tra cả trường hợp thành công và lỗi liên quan. Ví dụ với `POST /api/auth/login`, thông tin hợp lệ trả `200` cùng `token` và `user`. Sai mật khẩu trả `401` cùng `error.code`, `error.message` và `error.fields`. Xem [đặc tả đăng nhập](../../src/docs/api/01-auth.md).
- Khi code hoặc test lệch đặc tả đã chốt, sửa phần bị lệch. Nếu tính năng cần endpoint hoặc trường mới, trao đổi với thành viên phụ trách dữ liệu đó. Sau khi thống nhất, cập nhật danh mục, đặc tả, ví dụ và mục `Changes` của tài nguyên. Commit hợp đồng trước, tiếp đến mock, rồi mới tới frontend sử dụng endpoint.
- Gọi đường dẫn tương đối `/api/…` qua lớp API dùng chung. Dùng dữ liệu mock từ server và giữ cùng ID khi một hồ sơ đi qua nhiều tính năng. Mỗi màn hình đọc dữ liệu cần thể hiện trạng thái đang tải, lỗi có nút **Thử lại** và dữ liệu rỗng. Không nhúng bản ghi nghiệp vụ vào component hoặc lấy dữ liệu từ kho lưu trữ của PA2.

## 3. Đặt mã nguồn đúng thư mục

Mọi đường dẫn dưới đây tính từ gốc repo ClubFlow, tức thư mục `src/` trong workspace môn học. Phát triển trong cùng một ứng dụng. Khi thêm tính năng, làm theo ví dụ tích hợp C4 trong [FRONTEND.md](FRONTEND.md).

- Lưu mã nguồn, tài liệu, dữ liệu, cấu hình, asset và kết quả sinh ra vào đúng thư mục của đồ án. Với ClubFlow, đặt mã và công cụ phát triển trong `src/`, đề bài và hồ sơ nộp trong `pa/` theo từng mốc PA.
- Khi cần file tạm do agent tạo cho build, test, QA hoặc bàn giao, dùng `src/.tmp/` (đã được Git bỏ qua). Nếu cần đổi `TEMP`/`TMP`, đặt cho riêng tiến trình chạy lệnh, trỏ vào thư mục con của `src/.tmp/`. Quy tắc này cũng áp dụng cho ảnh chụp, log, cache riêng của tác vụ, bản clone và worktree phụ do agent tạo. Không dùng gốc ổ đĩa làm nơi chứa file của ClubFlow.
- Cuối phiên, dừng tiến trình do phiên mở nếu đã dùng xong, rồi dọn các file tạm đã xác minh là do phiên tạo và không còn cần. Nếu công cụ buộc phải ghi ngoài thư mục đồ án, báo rõ đường dẫn và lý do trước khi chạy.

| Phần việc | Vị trí và cách dùng |
| --- | --- |
| Đặc tả API | `docs/api/` chứa danh mục endpoint và file đặc tả theo tài nguyên. |
| Mock và dữ liệu ban đầu | `mock/routes/<feature>.mjs` chứa handler, `mock/data/<feature>.json` chứa dữ liệu mẫu nếu cần. Server tự nạp module khi khởi động. |
| Màn hình tính năng mới | Đặt component trong `client/src/features/<feature>/`, khai báo đường dẫn và vai trò tại `routes.jsx` trong cùng thư mục. Router tự nạp các file này. Ghi URL và endpoint của màn hình vào bảng route trong `FRONTEND.md`. |
| Giao diện và logic dùng chung | `client/src/design/` chứa CSS và tài nguyên thiết kế. `client/src/shared/` chứa component, API client và phiên đăng nhập. `shared/` ở gốc repo chứa logic dùng chung cho client và mock, như kiểm tra dữ liệu. |
| Kiểm thử và bản build | `checks/` chứa kiểm tra hợp đồng, mock và trình duyệt. `client/dist/` do Vite sinh bằng `npm run build`. Chỉnh mã giao diện trong `client/src/`. |

## Kiểm tra trước khi bàn giao

- Chạy `npm test` từ gốc repo. Lệnh này khởi động mock riêng, chạy trình kiểm tra hợp đồng của môn và kiểm các giá trị JSON. Các phản hồi CSV/PDF được kiểm kiểu nội dung và dữ liệu trong `checks/applications.test.mjs`. Khi thêm bộ test cho tính năng, chạy cả bộ test đó.
- Khi sửa UI, đối chiếu màn hình với trang mẫu ở 360, 768 và 1280 px, kiểm tra sáng/tối và luồng theo vai trò. Chạy `npm run build` rồi thử bản build với bốn chế độ mock `normal`, `slow`, `error`, `empty` theo [hướng dẫn chạy](FRONTEND.md).
- Với thay đổi chỉ thuộc UI, xem `git diff -- docs/api mock` trước khi commit để phát hiện thay đổi ngoài phạm vi.
