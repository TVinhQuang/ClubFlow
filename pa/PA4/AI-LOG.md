# AI-LOG.md — ClubFlow PA4

## PA#4

### 2026-12-04 — Dọn thư mục nguồn trước khi làm backend

Tool: OpenAI Codex.
Asked for: Chuyển phần riêng của PA3 về thư mục PA3 để nhóm tiếp tục dùng chung `src/` cho PA4.
Kept: Codex chuyển hồ sơ và kết quả kiểm tra cũ về `pa/PA3/`, tách hướng dẫn bàn giao khỏi tài liệu phát triển và giữ bảng tài khoản demo mà trình kiểm tra hợp đồng đọc từ `src/FRONTEND.md`.
Changed: Codex sửa các liên kết tài liệu sau khi chuyển và đổi tên gói npm ở gốc từ `clubflow-pa3` thành `clubflow`.
Rejected: Người dùng chỉ ra việc giữ `AGENTS.md` của PA3 trong `src/` là sai phạm vi. Codex chuyển file về `pa/PA3/AGENTS.md` và sửa các tham chiếu liên quan.
By hand: Người dùng xác định cách tổ chức thư mục theo PA và nhận diện quy ước phân công của PA3 khi rà lại `src/`.

Kiểm tra sau khi chuyển: 22/22 test đạt, 52/52 ví dụ API khớp hợp đồng. Đã đối chiếu SHA-256 của bản ZIP PA3, ba hồ sơ đã chuyển và nội dung của bốn thư mục kiểm tra cũ.

### 2026-12-04 — Read the PA4 requirements and submission rules

Tool: OpenAI Codex.
Asked for: Read the PA4 materials and explain in Vietnamese what the team must build and submit.
Kept: The response covers the server, rule tests, grading workflow, evidence and submission contents. The rubric requires a fresh seed for each contract file and each documented check; the checker guide describes a run in which state carries between files.
Changed: Added the PA4 section heading to this working log.
Rejected: No rejection recorded at the time of this entry. Codex checked the packaging and scoring instructions against the rubric's submission page.
By hand: The user requested the requirements walkthrough before backend implementation.

### 2026-12-05 — Recheck the PA4 hand-in alongside PA5

Tool: OpenAI Codex.
Asked for: Reread both assignments and explain what the team needs to build and submit.
Kept: The PA4 rubric sets the fresh-seed marking procedure, the test-first commit order and the separate submission of marking.env when using object storage.
Changed: No product or test changes during this reading.
Rejected: No rejection recorded for this reading.
By hand: The user requested the comparison. Team verification of the final build and scores is still pending.

### 2026-12-05 — Propose ownership of the Express work

Tool: OpenAI Codex.
Asked for: Divide PA4 and PA5 among the three team members and list their names and student IDs in the repository README.
Kept: The proposed PA4 split follows the team's PA3 feature ownership. R8 is shared at the assessment-to-result handoff, and S4 includes both CV access and interviewer access.
Changed: The README now distinguishes planned responsibilities from completed contributions.
Rejected: No rejection was recorded for this task.
By hand: The user supplied the roster and requested that it appear on GitHub.

### 2026-12-05 — Start Quang's foundation handoff

Tool: OpenAI Codex.
Asked for: Identify the first work to do on Quang's part after agreeing on the team split.
Kept: Recorded the kickoff request and mapped the existing seed IDs. The proposed handoff adds Student B at A09 and moves the first new application to A10.
Changed: Identified the PA3 browser walk's A09 references for review when the PA4 seed changes.
Rejected: No rejection recorded.
By hand: Quang initiated the kickoff. Codex ran the existing mock suite. All 22 tests passed, including the 52-example contract check.

### 2026-12-05 — Approve the PostgreSQL seed

Tool: OpenAI Codex.
Asked for: Implement Quang's accepted seed contract using test-first commits and keep PA5 evidence.
Kept: A01–A08, five demo sign-ins and generated IDs. The Executive alone may receive the exact A01 screening note.
Changed: Quang chose rejected for A09 so it requires no additional screening or scheduling.
Rejected: The assistant's earlier suggestion to start A09 as submitted.
By hand: Trần Vinh Quang approved the data, repeatable reset, PostgreSQL relationships and role boundary before implementation.

Verification: The contract landed in `1d2833d`. Tests in `602d194` failed before the implementation. The sign-in probe returned 404 instead of 200 and the mock contract reported three failed examples. In `0e7eb60` the full mock suite passed. The PostgreSQL job found a separate error in Codex's FK test: changing all applicant IDs at once also violated the per-position uniqueness constraint. After inspecting the CI annotations, Codex changed the test in `692de62` to check each of the 18 relationships individually with the original SQLSTATE requirement. No API assertion was removed.

Final check: [run 47513920260](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513920260) passed with PostgreSQL 17, two `npm run seed` commands and both the HTTP and mock suites.

### 2026-12-05 — Executive campaign publication (R1)

Quang asked for the next step after the seed. Codex selected the campaign editor contract from Quang's assignment. Quang explicitly authorized pushing the test and implementation commits to `pa4/backend`.

Codex wrote three HTTP tests for rejected publication, draft/public reads and writes, and the Executive-only confirmation lock. A local Express request with a blank campaign name returned 404 instead of 400. The [PostgreSQL run at fb3f840](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516171890) reproduced it. Codex compared the test diff to the existing contract and kept the specified status codes, field paths and response shapes.

Implementation commit `228c427` uses the PA3 field validator and a PostgreSQL transaction. The migration copies the existing public campaign into the initial draft. Publication also updates position names while retaining the foreign-key targets of existing applications. These implementation choices were made by Codex. Quang's recorded decision concerns the push.

The [implementation run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856) passed the Express/PostgreSQL 17 and mock/contract jobs. The R1 diff contained no changes to the HTTP tests after the red commit. A full local server test run could not connect to PostgreSQL on port 5432. The nine local role checks and all 22 local mock tests passed.

### 2026-12-05 — Publish the dossiers and implement C4

Quang authorized publishing the PA4/PA5 working files on the team branch and continuing with C4. Codex pushed the ten dossier and contract-check files in `1ec7f41`.

Codex used the existing HTTP contract to write four tests in `ceae6be`. Before implementation, an Executive submitting a duration of 25 minutes received 404 locally and on PostgreSQL CI. The required response was 400 with a field error on `duration`. The test also reads back the previously saved settings after rejection. The other tests cover draft-only positions, replacing or clearing assignments, the role and confirmation boundaries, and preserving an existing schedule draft until it can be regenerated.

Codex chose to reuse the PA3 validator and campaign row lock. Code in `4029621` stores the settings and flags changed drafts in one transaction. The tests install a generated draft directly in the test database because C8 belongs to Cường. The implementation diff changes neither the tests nor the API contract. The local mock suite passed 22/22. [Red CI](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517510274) · [Green Express/PostgreSQL CI](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517781959/job/145667074929)
