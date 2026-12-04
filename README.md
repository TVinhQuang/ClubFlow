# ClubFlow

Nhóm phát triển ClubFlow trong [src/](src/README.md). Mỗi mốc học phần có một thư mục hồ sơ riêng. AI log và báo cáo tự chấm được cập nhật trực tiếp trong thư mục của mốc đang làm.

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
