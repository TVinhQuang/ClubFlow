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

### 2026-12-05 — Foundation rules and security handoff

Tool: OpenAI Codex.
Asked for: Merge Quang's team rules and continue the foundation work for the PA4/PA5 handoff.
Kept: The existing PA4/PA5 rules, approved seed, API examples and test expectations. Added S1/S3 HTTP checks for the implemented routes, S2 startup coverage, independent replay of the three foundation contract files and a restart persistence test.
Changed: The first draft of the S2 startup probe expected OPTIONS on the login route to return 200. Express returned 404 and the contract only specifies POST. Codex replaced that assumption with the documented field-error response to a POST. Missing-key startup is still required to exit with a diagnostic.
Rejected: Treating that OPTIONS failure as a backend defect or counting a mock replay as Express evidence.
By hand: Quang supplied the extra rules and asked for them to be merged. Human review and commit of the red C2 browser test are pending.

Observed: S2 startup passed, the history patterns returned no candidates in 75 reachable commits, and 22 mock tests passed. Three isolated mock contract files passed 2/2, 6/6 and 2/2 on Node 24.22.1. A first Windows Node 24.19.0 checker process aborted in libuv after printing 2/2 for the first file. The new PostgreSQL checks await CI. Chrome logged in through the mock, loaded the setup page, then received a controlled 401 and stayed on that page. This is a red C2 client regression, independent of the role checks already demonstrated on Express.

### 2026-12-05 — C2 session expiry in the built frontend

Tool: OpenAI Codex.
Asked for: Repair authenticated 401 handling after Quang reviewed the regression test. Run the original test and record both outcomes.
Kept: Quang's standalone test commit `15a228a`. The test's Git blob before and after the fix was `9a5ae4c720ce88c6f40197a6df1f080679f3cca2`.
Changed: The session provider clears the active session and redirects to sign-in with the original URL. The login form shows the expiry message. A late response belonging to an earlier session cannot clear a newer sign-in.
Rejected: The first implementation allowed the route guard to replace the redirect state. Chrome reached the login page, but the test timed out waiting for the message. Codex removed the competing redirect.
By hand: Trần Vinh Quang read, approved and separately committed the test before asking Codex to repair the client.

Local Chrome replay with the seeded mock and a controlled HTTP 401: red on `15a228a`, still at `/executive/setup`; green after rebuilding, at `/login` with the visible notice and no sign-out control. The same test exited 1 then 0. The mock/contract suite passed 22/22. [Commands and build evidence](../PA5/HARNESS.md#c2-session-expiry)

### 2026-12-05 — Verify the pushed C2 fix

Tool: OpenAI Codex.
Asked for: Check Quang's approved C2 implementation commit and continue the foundation handoff.
Kept: The reviewed implementation and browser test. The test blob and both source blobs match the locally verified versions.
Changed: Codex documented the remote SHA and existing CI job results and prepared an Express-backed browser step for the next push.
Rejected: Attributing the local browser result or the uncommitted S1/S3 and foundation tests to the prior hosted run.
By hand: Quang reviewed and committed the two frontend files as `5a351ff`. Codex verified that GitHub served that SHA on `pa4/backend` and reran the unchanged C2 test locally with the matching bundle. Both existing hosted jobs passed. [GitHub run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47524155752)

### 2026-12-05 — Agree the clock used across modules

Tool: OpenAI Codex.
Asked for: Apply Quang's decision about the Express clock to the handoff for applications, scheduling and interviews.
Kept: The shared PATCH path, Executive authorization, same-minute retry and validation for earlier times.
Changed: The contract now distinguishes seed reset to `APP_TODAY` from Express restart with the persisted time. It includes three executable examples and the API setup for replaying the schedule and interview files.
Rejected: Resetting Express time on every process start, which would reopen intake after the Executive had advanced past the deadline.
By hand: Trần Vinh Quang selected the Express lifecycle and access rule. Codex updated the contract and replayed the examples on the mock. The member's contract commit and the Express test-first cycle are pending. [Brief](brief.md) · [Contract](../../src/docs/api/00-demo-clock.md)

### 2026-12-05 — Express clock tests after contract review

Tool: OpenAI Codex.
Asked for: Verify Quang's contract commit and continue the test-first cycle.
Kept: The five API documents in `114e8a3` supply the expectations for the HTTP tests.
Changed: Added checks for access, minute validation, restart, reseeding with a custom start, application intake and interviewer eligibility. The restart test first tries the preceding minute, then retries the saved minute. Together those responses reveal the restored time through the API.
Rejected: Counting a missing database connection as evidence of a clock defect. The two local access cases reached Express and received 404. The six database cases stopped in setup.
By hand: Quang reviewed and committed the contract before asking for the tests. Review and commit of the clock tests are pending. [Red evidence](../PA5/HARNESS.md#express-clock-before-implementation)

### 2026-12-05 — Implement the approved Express clock

Tool: OpenAI Codex.
Asked for: Continue after Quang reviewed and pushed the clock tests.
Kept: The committed tests and API examples. Missing and invalid credentials must yield HTTP 401.
Changed: Seed and migration initialize a single PostgreSQL clock. Only the Executive can advance it. The submission and interview-detail queries read its selected minute. The server environment variables are now read in `server/src/config.mjs`.
Rejected: Reading a new clock value from the process environment on restart, which could reopen intake.
By hand: Quang reviewed the tests and pushed `703909b`. Codex verified the failing CI job and reran the unchanged access test successfully on the local implementation. The implementation review and PostgreSQL verification are pending. [Harness evidence](../PA5/HARNESS.md#express-clock-before-implementation)

### 2026-12-05 — Verify the clock and prepare the foundation handoff

Tool: OpenAI Codex.
Asked for: Verify Quang's implementation push and continue the remaining PA4/PA5 checks.
Kept: The approved clock tests. Git showed that only backend implementation files changed between the failing and passing commits.
Changed: The next independent contract replays include the new clock file alongside sign-in, campaigns and interview setup. The fixture stops Express, seeds, then starts it for each case. Persistence checks restart the server on the existing data.
Rejected: Treating the interview eligibility fixture as proof of a complete schedule confirmation or assessment submission.
By hand: Quang reviewed and pushed `cde3f69`. Codex verified its branch SHA and both successful jobs. The next foundation checks await member review and their own CI run. [Green run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238)

### 2026-12-05 — Finish Quang's foundation and hand it to the two module owners

Tool: OpenAI Codex.
Asked for: Verify the reviewed push, finish Quang's responsibilities and prepare one review for the team.
Kept: The approved seed, clock behavior, C2 test and public error shape. The new Chromium check uses separate Executive and visitor sessions. It reads the saved duration and public campaign after restarting Express on the same PostgreSQL schema.
Changed: Added the browser acceptance in `ab50925`. Documented the JWT lifetime in `341c277`. Test `d8dd33d` exposed a missing upper bound after signature verification. Fix `86064ef` enforces the time bounds and keeps the issued lifetime at 12 hours.
Rejected: Counting a controlled 401 as proof that changing the real signing key invalidates an open browser session, or counting fixture-only schedule checks as C9/C10 completion.
By hand: Trần Vinh Quang confirmed his push, set the handoff scope and authorized small Codex commits for a single later review. Codex made and pushed this batch. [Browser replay](https://github.com/TVinhQuang/ClubFlow/actions/runs/47540522034/job/145737526201) · [JWT test and fix](../PA5/HARNESS.md#session-lifetime)
