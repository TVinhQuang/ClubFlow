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
