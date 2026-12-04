# ClubFlow PA3

ClubFlow is developed as one React project. The repository root is the course workspace's `src/` directory. Assignment documents and submitted ZIPs are in the sibling `pa/` directory. The final PA2 source is available in Git at `b297635`.

## Thành và Cường bắt đầu PA3

**Nếu tải repo lần đầu**, lấy thẳng nhánh nền PA3 và mở thư mục vừa tải.

```sh
git clone --branch pa3/foundation https://github.com/TVinhQuang/ClubFlow.git
cd ClubFlow
```

**Nếu đã có repo PA2**, mở terminal trong repo đó và chạy `git fetch origin`. Sau đó, dù dùng repo mới hay cũ, mỗi người chạy **một** lệnh ở dòng của mình để tạo nhánh làm việc từ cùng bản nền.

| Thành viên | Phần phụ trách | Lệnh tạo nhánh lần đầu |
| --- | --- | --- |
| Lê Tấn Thành | Hồ sơ ứng tuyển và kết quả (C5–C7, C11) | `git switch --no-track -c pa3/thanh-applications origin/pa3/foundation` |
| Nguyễn Thái Cường | Xếp lịch và đánh giá phỏng vấn (C8–C10) | `git switch --no-track -c pa3/cuong-interviews origin/pa3/foundation` |

Chạy web theo hướng dẫn bên dưới, đọc [quy ước của nhóm](AGENTS.md) và xem [dữ liệu hai phần dùng chung](FRONTEND.md#shared-data-between-the-three-parts). Sau khi commit phần của mình, chạy `git push -u origin HEAD` trên nhánh cá nhân. Khi mở pull request trên GitHub, chọn **base** là `pa3/foundation` và **compare** là nhánh cá nhân để Quang tích hợp.

## Run the app

Use Node 22.12 or newer. From this repository, run `npm run mock` in one terminal. In another, run `npm ci --prefix client` and `npm run dev`. Open the URL printed by Vite. To view the build, run `npm run build` and `npm run preview`. Start the mock before using the development server or preview.

Open [FRONTEND.md](FRONTEND.md) for demo accounts, browser routes and the module handoff. See [docs/api/](../../src/docs/api/README.md) for the API contract. Frontend source lives in `client/src/`, and the production build goes to `client/dist/`.

Before adding a feature, read [the team's development rules](AGENTS.md) for the existing UI, API-based tests and directory layout.

## Verify

Run `npm test` from this repository for the mock and API contract checks. The browser check and its optional local HTML validation are described in FRONTEND.md.
