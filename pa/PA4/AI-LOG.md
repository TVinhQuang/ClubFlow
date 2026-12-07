# AI-LOG.md — ClubFlow PA4

## PA#4

### 2026-12-04 — Organize the source directory before backend work

Tool: OpenAI Codex.
Asked for: Move PA3-specific material into its own directory so PA4 could share `src/`.
Kept: Codex moved the dossier and prior check results to `pa/PA3/`, separated handoff guidance from development notes and retained the demo-account table read by the checker in `src/FRONTEND.md`.
Changed: Codex updated document links and renamed the root npm package from `clubflow-pa3` to `clubflow`.
Rejected: The user identified the PA3-specific rules in `src/` as misplaced. Codex moved them to `pa/PA3/AGENTS.md` and updated the references.
By hand: The user chose the per-PA layout and identified the PA3 ownership rules while reviewing `src/`.

After the move, 22/22 tests passed and 52/52 API examples matched. Verification covered the PA3 ZIP's SHA-256, the three moved dossier files and the contents of the four prior check directories.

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

Tool: OpenAI Codex.
Asked for: Continue Quang's foundation work after the seed and push the R1 commits to the team branch.
Kept: Three HTTP tests for invalid publication, private drafts and the Executive-only lock. A blank campaign name returned 404 locally and on CI where the contract required 400. The tests and API contract stayed fixed during the repair.
Changed: Codex reused the PA3 validator, copied the original public campaign into the initial draft during migration and updated position names inside the publication transaction while retaining the existing foreign-key targets.
Rejected: No separate rejection was recorded. Local PostgreSQL on port 5432 was unavailable. Nine local role checks and 22 mock tests passed. The hosted service supplied the database result.
By hand: Quang authorized the push. Codex selected the R1 work, wrote the tests and implementation, compared the diff and verified both runs. [Red, `fb3f840`](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516171890) · [Green, `228c427`](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856)

### 2026-12-05 — Publish the dossiers and implement C4

Tool: OpenAI Codex.
Asked for: Publish the working PA4/PA5 dossiers and continue with C4.
Kept: Four HTTP tests in `ceae6be` used the existing contract. An invalid 25-minute duration returned 404 instead of 400 locally and in CI. The test reads back the settings after refusal. Other cases cover draft-only positions, replacing or clearing assignments, roles, confirmation and preserving a stale schedule draft.
Changed: Codex published ten dossier and checker files in `1ec7f41`. For C4 it reused the PA3 validator and campaign row lock. Implementation `4029621` saves settings and flags the stale draft in one transaction. The local mock suite passed 22/22.
Rejected: No separate rejection was recorded. C4 used a database fixture for the C8 draft because Cường owns schedule generation.
By hand: Quang authorized publication and continuation. Codex chose the implementation, ran the checks and pushed the commits. [Red CI](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517510274) · [Green PostgreSQL CI](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517781959/job/145667074929)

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

### 2026-12-05 — Verify the foundation with real HTTP sessions and repeated migration

Tool: OpenAI Codex.
Asked for: Quang requested real HTTP coverage, a rerun of the foundation, and an honest account of the gaps.
Kept: Production code, schema and API contracts. In `4310f42` PostgreSQL passed the new HTTP checks on the first run. The local mock suite passed 22/22 with 58/58 contract examples. Five focused local checks passed. CI ran the database-backed suite.
Changed: Codex tested nine invalid credential conditions per protected route, including the anonymous unsecured format sample in `27e13ce`. In `3aa4aba` the altered payload stays valid JSON and retains the original role. The S1 regression checks both login fields, six list fields and a successful sign-in afterwards. The migration rehearsal in `0b7d62f` compares stored data after each of two runs.
Rejected: Reporting literal-input checks as exact rubric SQL-payload coverage, or treating an anonymous unsecured sample as a test with authenticated user claims. The coverage limits are recorded in BACKEND.
By hand: Quang requested the audit and authorized the branch commits and pushes. Codex ran the checks and inspected CI. An independent ChatGPT assessment was conditional in the request. No attributable report or confirmed review was present in the evidence examined. [HTTP regression](https://github.com/TVinhQuang/ClubFlow/actions/runs/47543452683/job/145746680350) · [Coverage and commands](../../src/BACKEND.md#reproduce-s1s3)

### 2026-12-06 — S1 sign-in and application search

Tool: OpenAI Codex.
Asked for: Quang requested S1 regressions against implemented endpoints, CSV export verification by Thành, English documentation and a push to the team branch.
Kept: The Vietnamese UI, API response examples, seed and production handlers. The existing mock suite passed all 22 tests and all 58 contract examples locally.
Changed: Test commit `2dc7898` adds a real sign-in for a fictional quoted address with a near-match refusal, and a literal search across three similar profiles. The first CI run passed on PostgreSQL 17. The backend guide records the test names, replay command and precise scope.
Rejected: Recording a Red or marking the rubric's exact attack-string checks or Express CSV verification as passed.
By hand: Quang clarified the language scope, assigned CSV to Thành and authorized the push. Codex wrote the tests and documentation, reviewed the parameterized email lookup and fixed list query, and verified CI. [First PostgreSQL run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47546426451/job/145755954473)

### 2026-12-05 — Thành's full-server draft, set aside (recorded 6 December)

Tool: Claude (Claude Opus 5.5, Claude app with the repository folder connected).
Asked for: Thành asked Claude to carry out the PA4 back end described in the course rubric: an Express server in `server/` on PostgreSQL through `DATABASE_URL`, JWT sign-in, Multer uploads, rules R1–R8, security checks S1–S5, tests committed before code and a `BACKEND.md` guide. He attached the PA4 rubric and the Classroom assignment page. His messages: “tiếp tục làm pa4 cho tôi” (“continue PA4 for me”), then “Dựa vào 2 nguồn tôi vừa cung cấp hãy giúp tôi thực hiện” (“based on the two sources I just provided, help me carry it out”).
Kept: Nothing from this draft is in the repository. Claude built a complete Express server on a local branch `pa4/server` (20 commits under Thành's name) and handed it over as a Git bundle.
Changed: No pushed file. The draft used its own layout (bcryptjs, `APP_NOW`, Student B as A04), which no longer matched Quang's foundation pushed that evening.
Rejected: Thành set the draft aside after reading the README roster, so that Quang, Thành and Cường each build their own module; pushing it would have put the other owners' parts under his name.
By hand: Thành chose the commit name, decided not to push the bundle and asked Claude to follow the roster instead.

### 2026-12-06 — Applications, CVs and CSV export (C5–C7)

Tool: Claude (Claude Opus 5.5).
Asked for: After pulling Quang's foundation at `7c1e2db` and reading the roster in the README, Thành asked Claude to do only his assigned share of PA4 and PA5. For PA4 that share is applications, screening, CV upload and download, outcomes and notifications (C5–C7, C11), with rules R2–R4, S4–S5, outcome publication under R8 and the S1 check on the CSV export. The work had to follow AGENTS.md: contract changes first, a failing test committed before its code, no test, contract or seed loosened to make a check pass, and no push without his decision. His message: “giúp tôi làm PA4, PA5 theo phân công trong README” (“help me do PA4 and PA5 according to the assignment in the README”).
Kept: Quang's `applications.mjs` routes, seed (A09, A10) and test fixture. Six new HTTP tests (R2 ×2, R3, R4, S4 ×2) passed on their first run against those routes and are recorded as green-from-the-start regressions.
Changed: Contract first (`7eab16e`): CV judged by content, CSV export checks and order, duplicate names the existing ID. Tests (`a220383`): red for S5 (a real PDF named `../../index.js` answered 400) and both S1 CSV tests (404). Code (`828d466`): content check, `nosniff`, display base name, `GET /api/applications/export` sharing the list's checks and order with formula cells neutralized. `node checks/contract-check.mjs --only 04-applications.md` on a fresh Express seed: 18/18.
Rejected: Claude's first test run failed with 401 on every student sign-in: the fixture's `login(name)` derives the password from the name (`studentA-demo`), which only fits `exec` and the interviewers. The test file signs in with the listed passwords instead of changing Quang's fixture. Claude also withdrew, before committing, starting-state requests added to 08 and 09: the PA3 `npm test` replay went red (409 `LOCKED`).
By hand: Thành asked for the work and owns the push and pull request. The replay mode for 07–09 and Quang's review of the cross-owner edits are left to the team.

### 2026-12-06 — Outcomes, publication and notifications (C11)

Tool: Claude (Claude Opus 5.5).
Asked for: The same request, for C11: record each outcome only after an assessed interview, publish outcomes under R8 once the schedule is confirmed, notify each student in the app, and keep the private screening note hidden from students after publication (S4).
Kept: Assessments stay in `interviews.assessment`, owned by Cường; outcomes read them by application ID.
Changed: Tests (`67ef93c`, five, all red on 404): outcome rules and roles, one notification per publication, publish body and role checks, owner-only notifications that survive a restart, and the A01 note absent after publication. Code (`fec909d`): `server/src/outcomes.mjs`, a `notifications` table, the seed's `TRUNCATE`, `one()` exported. Server tests 47/47; PA3 `npm test` 22/22.
Rejected: Writing the confirmed schedule through Cường's endpoints, which are not merged; the tests write the confirmed state and the A01 assessment into the test schema, as Quang's C10 clock test does.
By hand: Thành reviews the result before pushing. Quang reviews `schema.sql`, `seed.mjs` and the `one()` export.

### 2026-12-07 — R5/R6 schedule tests before implementation (Cường)

Tool: Claude Code (Claude Opus 5.5) for the coding session. Claude Code (prompt writing and review) wrote the request and reviewed the result.
Asked for: `server/test/schedule.test.mjs` only, red for the right reason, with set-up through the API (A01 shortlisted, A05/A07/A08 rejected, clock 22:01). No change to server code, contract, shared rules, mock, seed or other tests.
Kept: The ten listed tests. After review (Prompt 1b) one more: `R5 every interview of a draft lasts the one campaign duration, which generate writes to C4`.
Changed: Nothing outside the test file. Commit `58bd116` adds 290 lines to one file.
Rejected: No rejection recorded for this step.
By hand: Cường answered the contract questions in Prompt 1b, reviewed the red run and committed `58bd116`. A rerun of that commit on 7 December failed 12/12, each on the missing route: for example `R5 generate places only Shortlisted applications with an assigned interviewer, a free room and the campaign duration` with `404 !== 200`.

### 2026-12-07 — R5/R6 generate, read and save on Express (Cường)

Tool: Claude Code (Claude Opus 5.5). Claude Code (prompt writing and review) wrote the request and reviewed the diff.
Asked for: GET, generate and PUT in a new `server/src/schedule.mjs`. Use the shared rules in `shared/schedule.js`, store the draft in `campaigns.schedule_draft`, write in transactions with `FOR UPDATE`, answer `409 LOCKED` after confirmation. No schema change, no new package.
Kept: Only placed rows are stored. State, reason, conflicts and warnings are computed on each read with the same functions as the mock.
Changed: `2ea115e` adds `server/src/schedule.mjs` and mounts it in `server/src/start.mjs`, 165 lines. `git diff HEAD -- src/server/test src/docs/api src/shared src/mock` was empty.
Rejected: No rejection recorded for this step.
By hand: Cường reviewed the diff, ran the twelve tests green and committed `2ea115e`.

### 2026-12-07 — R7 confirmation tests before implementation (Cường)

Tool: Claude Code (Claude Opus 5.5). Claude Code (prompt writing and review) wrote the request.
Asked for: `server/test/schedule-confirm.test.mjs` only, with the ten listed tests for refused confirmations, a successful one that survives a restart, the lock that follows, S4 and BAD_JSON.
Kept: All ten tests in `d23751c`.
Changed: Nothing outside the test file.
Rejected: No rejection recorded for this step.
By hand: Cường committed `d23751c`. A rerun of that commit failed 8 of 10, for example `R7 confirmation is refused while a Conflict remains, naming the applications, and nothing changes` with `404 !== 409`. The two that passed, `R5 generate with no Shortlisted application returns 409 NO_SHORTLISTED` and `R6 broken JSON on generate and PUT returns 400 BAD_JSON, not 500`, cover generate and PUT, which already existed. We record them as green from the start.

### 2026-12-07 — R7 confirm and store interviews in one transaction (Cường)

Tool: Claude Code (Claude Opus 5.5). Claude Code (prompt writing and review) wrote the request and reviewed the diff.
Asked for: `POST /api/campaigns/:id/schedule/confirm` in the mock's order of checks. Stop if the C4 interviewer IDs are not user IDs. Do not touch `campaigns.mjs` or `applications.mjs`.
Kept: The contract's order: `SCHEDULE_STALE`, `NO_SHORTLISTED`, `SCHEDULE_NOT_READY` with one field per application, `APPLICATIONS_OPEN`, `REVIEW_INCOMPLETE`. Then the interviews are written and the campaign is marked confirmed in one transaction. The seed's interviewer IDs `iv-content` and `iv-comms` are user IDs, so no stop was needed.
Changed: `1d810c2` changes only `server/src/schedule.mjs` (+53/−1).
Rejected: The reviewer's brief asked for `409 NO_DRAFT` on a confirmation before any generation. The assistant refused, because 06-schedule.md lists no `NO_DRAFT` for confirm and its mock answers `SCHEDULE_NOT_READY`. We kept `SCHEDULE_NOT_READY`, and the reviewer agreed the brief was wrong.
By hand: Cường reviewed and committed `1d810c2`. The ten confirmation tests passed.

### 2026-12-07 — R8 assessment and S4 interviewer tests before implementation (Cường)

Tool: Claude Code (Claude Opus 5.5). Claude Code (prompt writing and review) wrote the request.
Asked for: `server/test/interviews-assessment.test.mjs` only, with eight tests for one assessment after the interview ends, refusals before confirmation, roles, 404s, persistence and the A01 screening note.
Kept: The eight tests in `0702b7e`.
Changed: Nothing outside the test file.
Rejected: No rejection recorded for this step.
By hand: Cường committed `0702b7e`. A rerun of that commit failed 8/8 on the missing route, for example `S4 int-comms cannot read or assess A01` with `404 !== 403`.

### 2026-12-07 — R8 submit one assessment per confirmed interview (Cường)

Tool: Claude Code (Claude Opus 5.5). Claude Code (prompt writing and review) wrote the request and reviewed the diff.
Asked for: `POST /api/interviews/:applicationId/assessment` in `server/src/interviews.mjs` in the contract's order. The interviewer comes from the token, never from the body. Do not touch other members' files.
Kept: The order `FORBIDDEN`, `ALREADY_ASSESSED`, `INTERVIEW_IN_PROGRESS`, then validation by `assessmentErrors`. The interview row is locked with `FOR UPDATE`.
Changed: `0576a48` changes only `server/src/interviews.mjs` (+47/−5). `git diff HEAD -- src/server/test src/docs/api src/shared src/mock` was empty.
Rejected: No rejection recorded for this step.
By hand: Cường reviewed and committed `0576a48`.

### 2026-12-07 — S4 403 for another interviewer's confirmed interview (Cường)

Tool: Claude Code (Claude Opus 5.5). Claude Code (prompt writing and review) wrote the request.
Asked for: One red test added at the end of `server/test/interviews-assessment.test.mjs` (additions only), then the fix in `server/src/interviews.mjs` only.
Kept: The contract. `GET /api/interviews/A02` as int-content answered 404, but `07-interviews.md:63` (line number at that commit) expects 403 `FORBIDDEN`. The new test `S4 opening another interviewer's confirmed interview returns 403 FORBIDDEN` (commit `bc2206f`, +15/−0) failed with `int-content opens A02 of int-comms` / `404 !== 403`.
Changed: `7da29d2` answers 403 only when a confirmed interview of that application belongs to another interviewer, and returns none of its data. Unknown applications and unconfirmed schedules still answer 404.
Rejected: Keeping the foundation's answer of 404 for every interview the caller does not own. The assistant found the mismatch while reading 07-interviews.md, and the contract example decided it.
By hand: Cường committed the test alone before asking for the fix, then replayed 04 → 06 → 07 in sequence on the demo database: 0 FAIL lines.

### 2026-12-07 — Contract replay alone on a fresh seed, and the contract change (Cường)

Tool: Claude Code (Claude Opus 5.5). Claude Code (prompt writing and review) wrote the requests.
Asked for: First a red test, `server/test/schedule-contract.test.mjs`, that replays 06 and 07 each alone on a freshly seeded Express server with `--strict-values`, the way the marker does. Then the smallest change that makes both pass, tried on copies first.
Kept: The server code. The sequence 04 → 06 → 07 had passed with 0 FAIL lines, but each file alone failed: `06-schedule.md: 2/9 examples answered as written; 7 FAIL line(s)` and `07-interviews.md: 2/11 examples answered as written; 9 FAIL line(s)` at `4ba491d`. The files relied on the screening and clock steps of 04, and 07 on the confirmation in 06.
Changed: Contract only, in `6771438`: 06 gained "Set-up from a fresh seed" (screening and the 22:01 clock) and now ends with a saved, unconfirmed draft. The successful confirm and the `409 LOCKED` save moved to the set-up of 07. Every other example stayed byte for byte, with dated `## Changes` lines. Afterwards 06 passed 12/12 and 07 20/20 alone. The mock suite still passed 22/22 with 70/70 examples replayed in sequence.
Rejected: Changing server code or the seed to fit a sequential replay.
By hand: Cường approved the contract change as owner ("Agreed by Cường (owner); Quang and Thành informed.") and committed the test and the contract separately.

### 2026-12-07 — Code audit (A1) and hardening (Cường)

Tool: Claude Code (Claude Opus 5.5). Claude Code (prompt writing and review) wrote the requests and reviewed the report.
Asked for: A1, a line-by-line audit of `schedule.mjs`, `interviews.mjs` and the shared rules, report only. Then F1a, red tests for the chosen findings, and F1b, the fixes.
Kept: Cường's decisions: fix #1–#4 and #8, test #10–#12, document #5–#7 and #14. NUL bytes in other members' routes went to Quang and Thành, not into their files.
Changed: `806c11a` adds `server/test/schedule-hardening.test.mjs` (7 tests). It also adds one stricter assertion (`error.fields` is a non-null, non-array object) to the `refused()` helper of the three earlier test files; no assertion was removed. Four tests failed first, for the expected reasons:
- a NUL byte in a path id answered 500 instead of 404;
- a NUL in the summary answered 500 instead of 400;
- `[]` as the body after confirmation answered 409 `LOCKED` instead of 400 `BAD_JSON`;
- a PUT with 10 000 rows returned 648917 bytes, against a 10 KB limit.
The other three passed on their first run and are recorded as green from the start: the application rejected after the save, two parallel confirmations, two parallel assessments. `a54ceac` fixes the four:
- `router.param` returns 404 for an id outside `/^[A-Za-z0-9_-]{1,80}$/` before any SQL;
- `assessmentErrors` refuses NUL;
- the body is checked before the lock;
- a PUT with more rows than Shortlisted applications gets one `rows` error.
It also adds `ORDER BY id` and comments for #6 and #7. Results: 40/40 in the five files, 71/73 on the server with only the two known Windows Node 24 checker crashes, mock 22/22.
Rejected: The brief kept shared `rowsErrors` unchanged, so the row cap went into the route. The audit's findings #5, #6, #7 and #14 were marked "document only", not code changes; #6 and #7 became code comments in `a54ceac`.
By hand: Cường chose the findings to fix and committed tests and fix separately.

### 2026-12-07 — Integration build with pa4/thanh (A2) and the lint fix (Cường)

Tool: Claude Code (Claude Opus 5.5). Claude Code (prompt writing and review) wrote the requests.
Asked for: A local merge of `origin/pa4/thanh` into a separate worktree and branch, not pushed, then the lint and format gates, tests, each contract file alone on a fresh seed and the build.
Kept: The merge had one expected conflict in `server/src/start.mjs`; both mounts were kept. Format check passed, mock 22/22 with 70/70 examples. The server suite passed 86/87; the one failure was the known 01-auth checker crash. The client build succeeded. Replays alone with `--strict-values`:
- 00 3/3, 01 2/2, 02 6/6, 03 2/2, 06 12/12 and 07 20/20;
- 04 16/18, with only the CSV and PDF bodies flagged; 18/18 without `--strict-values`;
- 08 1/5 and 09 0/2.
Changed: Thành's new ESLint gate caught `server/test/schedule-confirm.test.mjs 6:16 error 'get' is defined but never used no-unused-vars`. `6658be6` removes the import and changes nothing else (+1/−1); ESLint is then clean on all eight of Cường's files.
Rejected: Fixing Thành's 08/09 replays or files.
By hand: Cường reviewed the report and committed `6658be6`. The integration branch stays local.

### 2026-12-07 — Independent QA session (B1) and the QA-05 fix (Cường)

Tool: Claude Code, a separate session given Prompt B1 that did not write the code. Claude Code (Claude Opus 5.5) made the QA-05 fix.
Asked for: B1, to find defects in the merged build (`a54ceac` + `549a896`) without editing the repository.
Kept: The QA report's results:
- npm test 85/87, the 2 failures being the known Node 24 crashes;
- R5 143/143, R6 15/15, R7 40/40, R8 67/67, S4 75/75, S1 11/11, persistence 16/16, robustness 79/91, front end 8/9;
- 10 parallel confirmations and 10 parallel assessments each stored exactly one.
Defects and owners:
- QA-01 (High): 08 and 09 fail alone on a fresh seed. Thành.
- QA-02 (Medium): NUL in application and notification ids gives 500. Thành.
- QA-03 (Medium): NUL in campaign ids gives 500. Quang.
- QA-04 (Medium): NUL in `internalNote` gives 500. Thành.
- QA-05 (Low): after a refused confirmation, the schedule table and counters keep the old draft until a reload. Cường.
QA-01 to QA-04 were handed to their owners.
Changed: `e0ed635` reloads the stored schedule after every 409 on confirm and keeps the server's list of applications to fix (+3/−1 in `client/src/features/schedule/SchedulePage.jsx`). Confirm runs only with no unsaved edits, so the reload cannot drop any. In the browser on Express, after the stored draft was changed behind the page, the refusal showed "1 đề xuất · 0 chưa xếp · 3 xung đột" with A01, A02 and A04 in conflict. Mock 22/22, build succeeded.
Rejected: No rejection recorded for this step.
By hand: Cường ran the QA session separately and committed `e0ed635`. Observed during the check: after Thành's seed had run on the shared demo database, the seed of `pa4/cuong-schedule` could no longer reset it ("cannot truncate a table referenced in a foreign key constraint", table `notifications`).

### 2026-12-07 — Manual browser test of C8–C10 (Cường)

Tool: Claude Code (browser pane and PowerShell checks).
Asked for: C8–C10 through the React build on Express and PostgreSQL 17, plus API edge cases, restart and session-expiry checks.
Kept: More than 280 API edge cases in 14 scripts kept outside the repository, with 0 defects in the C8–C10 code. Data was kept after a restart without reseeding (10 API responses byte-identical before and after). The expired-session redirect to `/login` with its notice was confirmed.
Changed: No code change. The UI gaps found are listed under "Open handoff items" in `src/BACKEND.md` and were handed to their owners.
Rejected: No rejection recorded for this step.
By hand: Cường restarted the server, once with a different `JWT_SECRET`, and judged each screen.

### 2026-12-07 — How the tests were protected (Cường)

After every implementation request we ran `git diff HEAD -- src/server/test src/docs/api src/shared src/mock`. For test, contract and mock files it was empty at every implementation step: `2ea115e`, `1d810c2`, `0576a48`, `7da29d2`, `a54ceac` and `e0ed635`. The one change to `src/shared` was the requested NUL check in `assessmentErrors` (`a54ceac`, one added line). Changes to existing test files were made in test-only commits and removed no assertion:
- the 403 test, additions only (`bc2206f`, +15/−0);
- one stricter assertion in each of three `refused()` helpers (`806c11a`);
- the unused import flagged by lint (`6658be6`).
No test uses `.skip`, `.only` or `todo`.

By hand throughout: Cường ran every commit, decided the contract questions and set up PostgreSQL 17 in Docker.

### 2026-12-07 — Merge pa4/thanh into one build (Cường)

Tool: Claude (Claude Code).
Asked for: Cường asked the assistant to create a branch from `pa4/cuong-schedule`, merge `origin/pa4/thanh` and resolve the conflicts.
Kept: Every log, brief and harness entry of both members, unchanged; Thành's 5–6 December entries come before Cường's 7 December ones.
Changed: Merge `6ac6232`:
- `src/server/src/start.mjs` keeps both routers (`/api/campaigns` schedule, `/api` outcomes);
- `pa/PA4/AI-LOG.md`, `pa/PA4/brief.md` and `pa/PA5/HARNESS.md` keep both sides;
- in `src/BACKEND.md` the R/S rows are joined: Thành's R2–R4, S1 and S5 rows, Cường's R5–R7 rows, and both owners' evidence in R8 and S4.
The assistant made the merge commit `42f5dfa` under Cường's git identity with a Co-Authored-By line. It was then amended into `6ac6232`, whose message no longer carries that line. The branch was created as `pa5/cuong-integration` and later renamed to `pa4/integration`.
Rejected: No rejection recorded for this step.
By hand: Cường reviewed the result, then ran an independent QA session on it: lint, format, mock 22/22, server 85/87 with the known Windows Node 24 crash (`UV_HANDLE_CLOSING` after 2/2 examples in 01-auth.md and 03-interview-setup.md), the contracts and C1–C11 over HTTP.

### 2026-12-07 — S4 assessment before confirmation answers 404 to an unassigned interviewer (Cường)

Tool: Claude (Claude Code).
Asked for: Make `POST /api/interviews/A01/assessment` as int-comms before confirmation answer 403 or 404 and change nothing. Do it in three reviewed steps: contract, red test, fix. An independent grading session caught the defect while following the PA4 rubric S4 row ("As int-comms: … submit A01's assessment" must get 403 or 404); Express answered `409 NOT_CONFIRMED` because `lockInterview` checked confirmation before ownership.
Kept: The assigned interviewer still gets `409 NOT_CONFIRMED` before confirmation, as 07-interviews.md documents. Every other test in `src/server/` is unchanged.
Changed:
- Contract `3814ed6`: the check order and `## Changes` of 07-interviews.md.
- Red test `17ed04d`: `S4 int-comms submitting A01's assessment before confirmation gets 404 and nothing changes`, which failed with `409 !== 404`.
- Mock check `6ace2a9`.
- Fix `0b4c818`, in Express and the mock.

The PA3 mock check "before confirmation: no interviews and no assessment" in `src/checks/interviews.test.mjs` changed because the contract rule changed in `3814ed6`. Its assessment request with no saved draft now expects 404 `NOT_FOUND` instead of 409. Its 409 `NOT_CONFIRMED` assertions were kept and now run after a saved draft for A03's draft interviewer, and an iv-comms 404 was added (6 → 12 assertions). That check failed with `409 !== 404` against the mock as committed before `0b4c818` and passed with the fix. After the fix: mock 22/22 with 70/70 examples, server 86/88 with only the two known Windows Node 24 crashes, 07 alone passed, lint and format passed.
Rejected: Falling back to the C4 position assignment when an application has no saved draft row. It means "eligible", not "assigned", and needed two rules.
By hand: Cường chose the saved draft row as the source of "assigned", reviewed each step and committed the four commits.

### 2026-12-07 — NUL characters reached PostgreSQL, fixed in Quang's and Thành's routes (Cường)

Tool: Claude (Claude Code).
Asked for: A red test, then the smallest central fix, after an independent QA probe found 28 requests answering 500 on a NUL.
Kept: Valid requests to the same routes answer as before; the C8–C10 routes, which already had the identifier guard, are unchanged.
Changed:
- Red test `ae5b084`: `src/server/test/nul-input.test.mjs`, which failed with `500 !== 404` and `500 !== 400`.
- Fix `373980f`: the identifier guard on the applications, campaigns and outcomes/notifications routers; `hasNul` in `src/shared/validation.js`; the screening note; a Multer parse error answers 400.

The assistant first wrote literal NUL bytes into two files and replaced them with the `\u0000` escape required by AGENTS.md before the checks were rerun.
Rejected: Silently stripping NUL characters, and leaving the unknown campaign fields as they are without recording them (they are listed under BACKEND.md "Not done", owner Quang).
By hand: Cường informed Quang and Thành, reviewed both diffs and committed them.

### 2026-12-07 — PA5 rules from incidents (Cường)

Tool: Claude (Claude Code).
Asked for: Three rules-file lines traced to incidents, one commit each, then the HARNESS timeline.
Kept: Every other AGENTS.md rule; the "Tests and evidence" defect rule was not repeated.
Changed: `9b50732`, `4eae1d4`, `379d933` and the HARNESS commit `2ad0be9`.
Rejected: A separate NUL bullet that repeated "Validate bodies, paths and queries"; the line was merged into that bullet instead.
By hand: Cường chose the wording and committed each change.
