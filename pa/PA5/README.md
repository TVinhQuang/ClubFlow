# PA5 · Harness và hồ sơ AI

Nhóm lưu bằng chứng CI của seed, R1 và C4 trong [HARNESS.md](HARNESS.md). Mỗi lần push lên nhánh phát triển đều chạy hai job, gồm bộ mock với các ví dụ hợp đồng và bộ test HTTP Express trên PostgreSQL 17. [Workflow GitHub Actions](../../.github/workflows/clubflow.yml)

Xem [quy cách nhánh nộp](../../README.md#nhánh-nộp) cho bản build demo PA6.

Phần CI của Quang đã chạy C1–C4 trên trình duyệt nối Express, cả khi đổi khóa đăng nhập. Thành bổ sung lệnh format/lint và đối chiếu AI log các lần nộp trước. Cường tổng hợp sự cố và thu `checks/gates-final.txt` từ checkout sạch khi cả nhóm chốt tag `final`. [Bằng chứng CI](https://github.com/TVinhQuang/ClubFlow/actions/runs/47540522034/job/145737526201) · [Bàn giao theo thành viên](../PA4/README.md)
