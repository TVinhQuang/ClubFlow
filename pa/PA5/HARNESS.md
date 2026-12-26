# ClubFlow harness

Working record for PA5. The first CI runs below belong to PA4 development.

## 1. Team

| Member | Student ID | Responsibility during PA4 and PA5 |
| --- | --- | --- |
| Trần Vinh Quang | 24127523 | Express foundation, campaigns, CI and the rules timeline |
| Lê Tấn Thành | 24127540 | Applications and outcomes, S1 verification of CSV export, formatting, lint and AI log reconciliation |
| Nguyễn Thái Cường | 24127336 | Scheduling and assessments, test commands and incident review |

## 2. The gates

| Check | Tool and command | Where it runs | History | Failure evidence |
| --- | --- | --- | --- | --- |
| PA6 browser regressions | From the built application root, run `node --test --test-concurrency=1 checks/express-pa6.mjs` with the same Playwright variables as C1–C4 and a disposable PostgreSQL 17 `DATABASE_URL`. | Local Chrome and the existing Express CI job with Chromium | Each scenario uses a separate seeded schema. Covers duplicate applications, note preservation, pagination, scheduling, Executive clock, publication, assessment details, small screens and Vietnamese errors. | [Local failures and retest](#pa6-browser-regressions) |
| PA6 campaign fields and application contracts | From `src/` with a disposable `DATABASE_URL`, run `node --test server/test/seed.test.mjs server/test/application-contract.test.mjs`. | Local and included in the existing Express suite | R1 tests in `f110019`, fix in `6053f7b`, replay instructions in `5cf15dc`. | [Local failures and rerun](#pa6-campaign-validation-and-application-contracts) |
| Recruitment flow on the PA3 mock, including API response examples | Node test runner, `npm test` from the application folder | Locally and on each push to a branch containing the workflow | Foundation tests introduced in `834394f`. GitHub Actions enabled in `933efb4`. | The PA3 log records local regression failures before `89454e6`. See section 5. |
| Approved seed, repeatable reset, applicant/position FKs, allocation under concurrent submissions and note visibility across roles | `npm ci --ignore-scripts`, then `npm test` in `server/` with PostgreSQL 17 | GitHub Actions and any development checkout with a test database | Gate and HTTP tests added in `602d194`, before implementation in `0e7eb60`. | [First red run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47512661074). |
| R1 draft isolation, atomic publication and Executive-only editing | Same Express/PostgreSQL test command | GitHub Actions on `pa4/backend` | Test `fb3f840`, implementation `228c427`. | [Express red, mock green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516171890) and [both jobs green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856). |
| C4 validation, settings persistence, role checks, confirmation lock and stale draft flag | `npm test` from `src/server/` with PostgreSQL 17 | Same two-job workflow | Four HTTP tests in `ceae6be`, implementation in `4029621`. Run the focused file with `node --env-file-if-exists=.env --test test/interview-setup.test.mjs` from the same directory. | [Express red, duration 25 returned 404](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517510274/job/145666232573) and [Express green with the same tests](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517781959/job/145667074929). |
| C2 session expiry in the production frontend | `node checks/session-expiry.mjs http://127.0.0.1:4173` from the application root | Local Chrome and hosted Chromium via the Vite proxy to seeded Express | Quang committed the test in `15a228a` and the fix in `5a351ff`. | [Local red and green outcomes](#c2-session-expiry) · [Hosted green, step 7](https://github.com/TVinhQuang/ClubFlow/actions/runs/47539701310/job/145734957097) |
| Executive clock, restart, reseed and recruitment deadlines | `npm test` from `server/` | Express on PostgreSQL 17 in GitHub Actions | Contract `114e8a3`, tests `703909b`, implementation `cde3f69`. | [Red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47536011339/job/145723481574) · [Green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238/job/145729220224) |
| C1–C4 on the built frontend, including sign-in after key rotation | `node --test checks/express-foundation.mjs` from the application root after building the client | CI Chromium, a private PG17 schema, Express and Vite preview | Added in `ab50925`. The visitor reads the published campaign while the Executive saves a draft. After publication and a setup change, Express restarts with a new key on the same data. | [Passing browser run, step 8](https://github.com/TVinhQuang/ClubFlow/actions/runs/47540522034/job/145737526201) |
| Upper bound on a verified session's lifetime | `node --test server/test/session-lifetime.test.mjs` from the application root | Locally and in the server job on every push | Contract `341c277`, test `d8dd33d`, fix `86064ef`. | [Boundary failure and repair](#session-lifetime) |
| C8–C10 scheduling, confirmation and assessments (R5–R8, S4) | `node --env-file-if-exists=.env --test test/schedule.test.mjs test/schedule-confirm.test.mjs test/interviews-assessment.test.mjs test/schedule-hardening.test.mjs` from `src/server/` with a disposable PostgreSQL 17 database; also part of `npm test` there | Locally, and in the server job wherever the workflow runs these files | Tests `58bd116`, `d23751c`, `0702b7e`, `bc2206f`, `806c11a`; implementation `2ea115e`, `1d810c2`, `0576a48`, `7da29d2`, `a54ceac`. 40/40 with the contract file below at `a54ceac`. | Local reruns of each test commit: 12/12, 8/10 and 8/8 failing on `404 !== …`; see [S4 403 mismatch](#s4-403-for-another-interviewers-interview) and [contract replay alone](#contract-files-replayed-only-in-sequence). |
| 06 and 07 contract examples, each alone on a fresh Express seed | `node --env-file-if-exists=.env --test test/schedule-contract.test.mjs` from `src/server/`. By hand: `node checks/contract-check.mjs --base http://localhost:3001 --only <file> --strict-values` after `npm run seed` and a restart | Locally; in the server job with `npm test` | Test `4ba491d`, contract change `6771438`. | [Red 2/9 and 2/11](#contract-files-replayed-only-in-sequence) |
| Built client on the PA3 mock | `node checks/browser-foundation.mjs` from the application root after the client build and Chromium installation | CI starts its own mock and Vite preview. It checks three widths and normal, slow, empty and error responses, then walks the mock recruitment flow. | Browser script introduced in `3a5288b` and added to hosted CI in `0b7d62f`. | [Mock PDF red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47543545081/job/145746970820) · [Green at `a7838d6`](https://github.com/TVinhQuang/ClubFlow/actions/runs/47543954390/job/145748237950) |
| Lint: ESLint recommended rules on the Node code (server, shared rules, mock, checks); format: Prettier check | `npm ci --ignore-scripts`, then `npm run lint` and `npm run format:check` from the application root (`src/` on the development branch) | Locally and in the `Mock and API contract` job on each push, before the tests | Added by Thành in `4516ea9`; findings fixed in `ac3fd41`, Thành's files formatted in `438c70f`. The format check starts with the files Thành owns (`eslint.config.mjs`, `server/src/outcomes.mjs` and his two test files); 46 files fail Prettier today, so the team decides when to reformat the rest after the C8–C10 merge. The React client is not linted yet. | Red at `4516ea9` locally: lint 7 errors, format check 4 files ([BOM incident](#thànhs-applications-and-outcomes-6-december)). Green at `438c70f`. Hosted runs appear once `pa4/thanh` is pushed. |

The first two hosted runs on `pa4/backend` both passed. [Workflow introduction, 933efb4](https://github.com/TVinhQuang/ClubFlow/actions/runs/47510596609) · [Team rules update, b17d7fb](https://github.com/TVinhQuang/ClubFlow/actions/runs/47510653388). Both are PA4 runs. Thành added the formatter and lint checks on `pa4/thanh`.

The first hosted run of `2dc7898` passed the two new S1 checks for exact sign-in and literal list search on PostgreSQL 17. They run through the existing server gate. There was no failed assertion or repair commit for either check. The exact rubric inputs are still unverified, and Thành owns the Express CSV export check. [First hosted result](https://github.com/TVinhQuang/ClubFlow/actions/runs/47546426451/job/145755954473) · [Cases and replay](../../src/BACKEND.md#reproduce-s1s3)

## 3. How to run the current checks

At `2162659`, step 5 passed S1/S3, S2 startup, the four independent contract replays and C4 persistence. Before each case the fixture stops Express, seeds its private schema and starts the server. The restart inside the persistence case keeps the saved data. Run `node --test test/startup-security.test.mjs` from `server/` for S2 alone. [Hosted server job](https://github.com/TVinhQuang/ClubFlow/actions/runs/47539701310/job/145734957097) · [S1–S3 commands and history scan](../../src/BACKEND.md#reproduce-s1s3)

Use Node 22.12 or later in the 22.x line. From a fresh checkout of the development branch:

```sh
cd src
npm test
```

The suite uses Node's built-in test runner and starts its own mock servers. It requires no application install, database or environment file. On the submission branches the package is at the repository root, so run `npm test` there. The latest local replay is recorded below. [Repository Actions page](https://github.com/TVinhQuang/ClubFlow/actions)

For the Express gate, use the PostgreSQL setup and environment settings in [BACKEND.md](../../src/BACKEND.md). From `src/server/`, run `npm ci --ignore-scripts` then `npm test`. The suite creates a unique schema and runs the seed on each test. The CI uses a fresh PostgreSQL 17 service.

### Demo clock contract replay

On 5 December, after Quang approved the Express clock contract, the working copy passed 22/22 tests on the PA3 mock. The full replay covered 58/58 examples and 26/26 listed endpoints. On a fresh mock, the three clock examples also passed with `node checks/contract-check.mjs --base http://localhost:3001 --only 00-demo-clock.md --strict-values` from the application folder.

On another fresh mock, file 04 passed 18/18 using the documented checker command. Running files 06 and 07 in sequence on the resulting data passed 9/9 and 11/11 respectively, both with strict values. This exercises the 22:01 intake closure and the 10:00 interview end. An extra `--strict-values` run on file 04 passed 16/18. Its two flags were for the CSV and PDF response blocks that show headers and omit the body, as the supplied checker guide directs. The suite's download tests passed. [File responses](../../src/docs/api/04-applications.md) · [Clock decision](../PA4/brief.md)

### Express clock before implementation

Quang committed the contract in `114e8a3`. On 5 December, the local working-copy test `Demo clock requires a valid session before changing the time` sent two real PATCH requests to Express on that baseline. Both the missing-token and invalid-token cases expected HTTP 401 with code `UNAUTHORIZED` and received HTTP 404 with code `NOT_FOUND`. The command exited 1. From the development repo root, rerun:

```sh
node --test src/server/test/demo-clock-access.test.mjs
```

Quang reviewed and pushed the four test and fixture files in `703909b`. The hosted Express/PostgreSQL 17 job failed and published assertions reporting HTTP 404 instead of 401. The mock job passed on the same commit. [Failed Express job](https://github.com/TVinhQuang/ClubFlow/actions/runs/47536011339/job/145723481574) · [Passing mock job](https://github.com/TVinhQuang/ClubFlow/actions/runs/47536011339/job/145723481832)

Quang reviewed and pushed the backend repair in `cde3f69`. GitHub Actions seeded the PostgreSQL 17 service twice and passed the server suite with the same clock tests as the red commit. An Express restart retained 10:00, and each of two seeds restored the configured 14:35 start. The intake test accepted an application at 22:00 and refused it at 22:01. The interview-detail test used a confirmed fixture and observed eligibility change at 10:00. Both the Express and mock jobs passed. [Green Express job](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238/job/145729220224) · [Green mock job](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238/job/145729219958)

The strict checker replayed four files independently on a fresh mock and then in CI on freshly seeded Express/PostgreSQL 17. Clock passed 3/3 examples, sign-in 2/2, campaigns 6/6 and interview setup 2/2. [Express replay](https://github.com/TVinhQuang/ClubFlow/actions/runs/47539701310/job/145734957097)

### Earlier PostgreSQL runs

Both jobs passed after the test correction in [run 47513730617](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513730617). The contract job covered 55 examples, and the Express job exercised the seed, role-specific responses, real submissions and repeat reseeding on PostgreSQL 17.

Commit `fa4648f` also invokes the documented `npm run seed` twice on the service database before running the isolated HTTP tests. Both jobs passed in [run 47513920260](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513920260).

## 4. Rules file timeline

| Date | Commit | Rule and reason |
| --- | --- | --- |
| 8 Nov 2026 | `074f44f` | Established feature ownership and the approved interface layout for the team. |
| 8 Nov 2026 | `a12878d` | Replaced the external layout reference with the generated PA2 page, templates and shared styles so a teammate could open the handoff from this repository alone. |
| 9 Nov 2026 | `9bcb462` | Replaced the blank-screen instruction after the owners implemented screens 2 and 3. Recorded role pages, shared services, feature styles and direct access to twelve pages for integration. |
| 9 Nov 2026 | `b297635` | At the PA2 submission review, made the rules a standalone product and UI contract. Required checking generated pages and recording the scope of actual manual and automated verification. |
| 28 Nov 2026 | `0d61e35` | At PA3 kickoff, required contracts and examples before mocks and UI changes, real API data in components, three responsive widths and a fresh mock for contract replay. |
| 28 Nov 2026 | `66a1ba6` | After consolidating source, directed contributors to the active client and mock directories and identified the separate PA2 reference snapshot. |
| 28 Nov 2026 | `1bc6169` | The single-working-directory decision removed the sibling checkout dependency. Contributors can retrieve the PA2 reference at `b297635`. |
| 28 Nov 2026 | `107f41e` | Added the team's API-example testing and feature layout conventions for the React implementation. |
| 30 Nov 2026 | `baf696c` | Put project scratch files inside ClubFlow so members can identify and clean their own work. |
| 30 Nov 2026 | `48e3414` | The PA3 evidence review clarified the root `npm test` gate, isolated mock startup, JSON value comparisons and separate content checks for PDF/CSV responses. |
| 4 Dec 2026 | `bbe4fb5` | The development layout put code under `src/`, moved PA3-specific guidance to `pa/PA3/AGENTS.md` and instructed contributors to keep each PA's log and assessment beside that PA. |
| 4 Dec 2026 | `d6c471d` | Preparing an application-root marking checkout removed the two development-layout rules files from that tree. This was a packaging change. |
| 4 Dec 2026 | `e6439f1` | Reverting PR #5 restored both files with the side-by-side layout so development could continue while the submission branches kept their own layout. |
| 5 Dec 2026 | `b17d7fb` | Quang asked to collect PA5 evidence during PA4. The active rules file now pairs contract changes, red tests and code commits with log entries and CI evidence. |
| 5 Dec 2026 | `1f96ab4` | Run the server gate against PostgreSQL and isolate one foreign key per failing write. The bulk-write incident in section 5 triggered this rule. |
| 5 Dec 2026 | `2162659` | The acceptance instructions require restarting Express without reseeding to check persistence. The clock decision in the PA4 brief explains why seed and restart must have different effects. The HTTP review rule also calls for a successful request alongside a refusal when a missing route could pass a negative assertion. The clock's earlier 404 exposed that ambiguity. [Clock decision](../PA4/brief.md) · [Clock failure](#express-clock-before-implementation) |
| 5 Dec 2026 | `92f27df` | Quang authorized small scoped commits on the assigned branch and explicitly authorized pushes to `pa4/backend`. Keep separate test and implementation commits for a defect. Record a new passing regression as observed. Escalate business, contract, schema, cross-owner and irreversible decisions to Quang. The repeated contract-first instruction was consolidated in the review section. [PA4 decision](../PA4/brief.md#2026-12-05--final-foundation-audit) |
| 6 Dec 2026 | `49a4552` | Quang requested a working agreement for all three members. Each feature owner reviews decisions within their module, affected owners coordinate shared changes and Thành verifies CSV export. Documentation is in English and the UI remains in Vietnamese. [Team decision](../PA4/brief.md#2026-12-06--team-rules-documentation-language-and-s1) |
| 6 Dec 2026 | `5a57f51` | Write invisible characters as escapes and run `npm run lint` and `npm run format:check` before each commit. Triggered by the BOM incident in section 5, caught by the new lint gate. Proposed by Thành for Quang's review. |
| 7 Dec 2026 | `9b50732` | Before implementing a route, give every refusal in its contract and in the rubric's S4 matrix a test with the exact status and code; a contract reading or a manual probe is not enough. Two S4 refusals answered the wrong status until a test pinned them. [S4 403 mismatch](#s4-403-for-another-interviewers-interview) · [S4 409 before confirmation](#s4-assessment-before-confirmation-answered-409) |
| 7 Dec 2026 | `4eae1d4` | Each contract file starts with its own set-up from a fresh seed and must pass alone with `--strict-values`; `schedule-contract.test.mjs` automates this for 06 and 07. Files 06 and 07 had passed only after earlier files created their state. [Contract replay alone](#contract-files-replayed-only-in-sequence) |
| 7 Dec 2026 | `379d933` | Validate through the shared validation: guard every path id with the shared identifier pattern and refuse a NUL in any string field with 400; a probed 500 is a defect. An automated QA probe found 28 requests answering 500 on a NUL. [NUL incident](#nul-characters-reached-postgresql) |
| 7 Dec 2026 | `8a218a3` (`submit/pa5-final`, tag `final`), ported to this branch | Added a "Never" list for this product and the root-layout gate commands. The final check against the PA5 rubric found the rules file had no never list and named only the `src/` commands, which differ from the submission layout's HARNESS section 3. Team decision at packaging. |

The history check used `git log --all --date=short --name-status -- AGENTS.md pa/PA3/AGENTS.md`. Rows include the two packaging transitions so a reader can follow the file between development and marking checkouts.

## 5. Self-review

### Browser PDF preview

At `0b7d62f` the first hosted run of the complete PA3 browser check passed the slow/empty/error/retry checks on 16 routes. At Executive application review, Playwright's response-body accessor returned an empty string on the successful PDF retry. The assertion expected the PDF signature. The independent mock HTTP test read the seeded PDF successfully. In `a7838d6` Codex checked the bytes of the blob referenced by the preview iframe, keeping the HTTP content-type, signature and open-in-tab checks, and comparing every byte with the committed sample. The whole flow then passed in the same CI job. Future preview checks can use the bytes the user actually opens. [Failed job](https://github.com/TVinhQuang/ClubFlow/actions/runs/47543545081/job/145746970820) · [Passing job](https://github.com/TVinhQuang/ClubFlow/actions/runs/47543954390/job/145748237950)

### Session lifetime

The login route issued 12-hour sessions. A middleware test checked the verified claims at the 24-hour boundary and one second beyond it. At `d8dd33d`, the latter continued to the protected handler when the test expected 401. The CI server job failed on that assertion and the mock job passed. The unit test supplies claim values directly after verification. Step 8 separately exercises real signatures by rotating the Express key and observing the browser receive 401. Fix `86064ef` validates both timestamps and their interval. From the app root run `node --test server/test/session-lifetime.test.mjs`. The rule to pair success and refusal checks applies at time boundaries too. [Hosted red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47540941730/job/145738827594) · [Hosted green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47541068376/job/145739222982)

### C2 session expiry

Trần Vinh Quang reviewed and committed [the browser test](../../src/checks/session-expiry.mjs) alone in `15a228a`. From `src/`, build with `npm run build`, start the seeded mock with `npm run mock`, and serve the build with `npm run preview` in another terminal. With the PA3 Playwright/browser configuration, run `node checks/session-expiry.mjs http://127.0.0.1:4173` against the preview URL. Chrome signs in normally and the test supplies a 401 on the next setup read.

| Local Chrome run | Observation | Exit |
| --- | --- | --- |
| Red, test commit `15a228a` | Expected `/login`; the page remained at `/executive/setup`. | 1 |
| First repair | The URL reached `/login`. The guard had overwritten the expiry notice, and the visible-message assertion timed out. | 1 |
| Green, rebuilt client for `5a351ff` | `PASS: expired session returns to sign-in with a message.` The signed-out UI also passed. | 0 |

Git blob `9a5ae4c720ce88c6f40197a6df1f080679f3cca2` identifies the identical test in both commits. The verified bundle is `client/dist/assets/index-CZ16PqYZ.js` (SHA-256 `ac25f7ae4b9ec7c3a9d18d628b8f62473dac5aeb0e2f126564fa508598ef8c40`). After Quang approved and committed the fix, the local Chrome replay passed again on the matching bundle. Additional local checks covered storage removal, re-login to the original path including query and fragment, invalid credentials, a 403 response and manual sign-out.

GitHub recorded both existing jobs as successful for [the fix](https://github.com/TVinhQuang/ClubFlow/commit/5a351ff63f9c122188edcd8e13818162e9bb404b). That workflow ran the [mock/contract job](https://github.com/TVinhQuang/ClubFlow/actions/runs/47524155752/job/145686789241) and the [Express/PostgreSQL job](https://github.com/TVinhQuang/ClubFlow/actions/runs/47524155752/job/145686789477). Browser evidence for this commit comes from the local replay.

At `2162659`, the build and Chromium install passed. The readiness request went through the preview proxy to `/api/campaigns/current`. The unchanged browser test signed in through Express, loaded the Executive setup and supplied a controlled 401 on reload. Step 7 passed. [Hosted C2 regression](https://github.com/TVinhQuang/ClubFlow/actions/runs/47539701310/job/145734957097)

**PA4 R1 test-first evidence.** The test `R1 invalid publication reports field errors and preserves both draft and public campaign` observed 404 for publishing a blank name on the pre-implementation Express server. It expected 400 with a field error. A valid draft write also returned 404 where 200 was required. The red commit was `fb3f840` and the implementation was `228c427`. This is planned test-first evidence. The earlier PA4 foreign-key incident below records an unexpected defect. For atomic writes, the test separately re-reads the draft and public campaign after each rejected request.

**PA4 foreign-key test.** Codex initially reassigned every application's applicant in one SQL statement and expected a foreign-key violation. That operation also makes several applications share the same applicant and position. PostgreSQL raised the uniqueness error first. The [CI diagnosis](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513646001/job/145654286819) exposed the competing constraints. Commit `692de62` isolates each of nine records and asserts SQLSTATE 23503 independently for both keys (18 assertions). The production schema and the expected error code remained unchanged. The team rule now calls for one changed relationship per negative test.

**PA3 campaign deadline.** The mock accepted a campaign deadline after the first interview. A regression test submitted the invalid deadline and observed that the old implementation accepted it. The PA3 log records this among three failed checks. Commit `89454e6` corrected the validation and replay timeline. The automated test in `checks/foundation.test.mjs` now expects HTTP 400 with a field error on `closesAt`. The team already had an API-example testing rule; the regression test captured the specific date constraint. [PA3 log, final review](../PA3/AI-LOG.md)

### Thành's applications and outcomes (6 December)

**Invisible BOM in a test regex, caught by the lint gate.** Claude wrote `server/test/applications.test.mjs` in `a220383` with three regexes meant as `/^\uFEFF/`; the file held the literal, invisible U+FEFF character instead of the escape. The tests passed, so nothing showed it. The new lint gate went red on its first run at `4516ea9` (`npm run lint`: `no-irregular-whitespace` on lines 174, 180 and 200, among 7 errors). `ac3fd41` replaced the characters with the escape; the assertions are unchanged and the same 47 server tests pass. Rule added: write invisible characters as escapes and let the lint gate check every test and source file (AGENTS.md, see section 4).

**CV accepted or refused by its name, caught by a red HTTP test.** The S5 test committed in `a220383` uploaded a real PDF named `../../index.js` with type `text/javascript`. The foundation's submission handler passed the upload's name and declared type to the shared browser rules and answered 400, while the rubric expects the server to decide on the content and store the file under its own name. `828d466` passes a neutral name to the shared rules, decides on the first bytes (`%PDF-`), keeps only the base name for display and adds `nosniff` to the download. No new rule: AGENTS.md already requires the `%PDF-` check; the test now pins it.

**Self-contained contract files broke the PA3 replay, caught by `npm test` before commit.** To match the course's per-file reseed, Claude first added starting-state requests to `08-outcomes.md` and `09-notifications.md`. The PA3 gate (`npm test` from `src/`), which replays every contract file in one run on one mock, went red: after 07 confirms the schedule, the new screening request in 08 answered 409 `LOCKED`. The change was withdrawn before committing; 08 and 09 keep following 07 on the same server, and the choice between the two replay modes is listed for the team in [BACKEND.md](../../src/BACKEND.md#open-handoff-items).

### S4 403 for another interviewer's interview

The check that caught it was a contract reading, turned into a test. `07-interviews.md:63` (line number at that commit) shows `GET /api/interviews/A02` as int-content answering 403 `FORBIDDEN`; Express answered 404 for every interview the caller did not own. The test `S4 opening another interviewer's confirmed interview returns 403 FORBIDDEN` was added on its own in `bc2206f` (+15/−0, additions only). On that commit it failed with `int-content opens A02 of int-comms` / `404 !== 403`. Repair `7da29d2` answers 403 only when a confirmed interview of that application belongs to another interviewer, returns none of its data, and keeps 404 for unknown or unconfirmed interviews. From `src/server/` run `node --env-file-if-exists=.env --test test/interviews-assessment.test.mjs`. Team rule that follows (`9b50732`): read every refusal example of the contract and give each a test with the exact status and code before implementing the route.

### Contract files replayed only in sequence

The automated catch was `server/test/schedule-contract.test.mjs`, committed red in `4ba491d`. It replays 06 and 07 each alone on a freshly seeded Express server with `--strict-values`, as the rubric's marker does. The earlier manual replay ran 04 → 06 → 07 on one server and gave 0 FAIL lines, so the dependency was invisible. Alone, the two files failed:
- `06-schedule.md: 2/9 examples answered as written; 7 FAIL line(s)`: the screening and the 22:01 clock step came from 04;
- `07-interviews.md: 2/11 examples answered as written; 9 FAIL line(s)`: the confirmation came from 06.

The repair was a contract change, not code: `6771438` adds "Set-up from a fresh seed" to both files and moves the successful confirmation into 07. Afterwards 06 passed 12/12 and 07 20/20 alone, and the mock still passed 70/70 examples in sequence. On 7 December the same check, run on the local merge with `pa4/thanh`, found 08-outcomes.md at 1/5 and 09-notifications.md at 0/2 alone (QA-01, owner Thành). Team rule that follows (`4eae1d4`): replay every contract file alone on a fresh seed before handing in.

### S4 assessment before confirmation answered 409

The assistant wrote `lockInterview` in `src/server/src/interviews.mjs` to check `NOT_CONFIRMED` before ownership. Before confirmation, int-comms, who has no interview for A01, received 409 `NOT_CONFIRMED` for A01's assessment and so learned the schedule state. An independent session grading the build against the PA4 rubric's S4 row ("403 or 404 every time") caught it. Contract `3814ed6` keeps 409 `NOT_CONFIRMED` only for the interviewer on the application's saved draft row and answers 404 `NOT_FOUND` to everyone else. The red test, committed alone in `17ed04d`, failed with `409 !== 404` and pairs the refusal with int-content's 409 and a 201 after confirmation. Because the contract rule changed, the PA3 mock check changed in `6ace2a9` (6 → 12 assertions, none removed or loosened); the AI log records it. Fix `0b4c818` applies the ownership check first in Express and the mock. [CI green at `0b4c818`](https://github.com/TVinhQuang/ClubFlow/actions/runs/47828083195). Team rule that follows: `9b50732`.

### NUL characters reached PostgreSQL

This is the automated catch. The assistant-written auth, campaign, application and notification routes passed raw strings and path ids to SQL. An automated QA probe run by an independent QA session (about 1,190 requests across every module; its script and logs stayed outside the repository) found 28 answering 500 (`invalid byte sequence for encoding UTF8: 0x00`). The red test `nul-input.test.mjs`, committed alone in `ae5b084`, failed with `500 !== 404` and `500 !== 400`; each refusal is paired with a valid request to the same route. Fix `373980f` gives those routers the identifier guard already used by the C8–C10 routes (404 before any SQL) and makes the shared validation refuse a NUL with 400 on the named field. [CI green at `373980f`](https://github.com/TVinhQuang/ClubFlow/actions/runs/47832271843). Still open: fields the contract does not define in campaign draft and publish, where a NUL still answers 500 ([BACKEND.md, "Not done"](../../src/BACKEND.md#not-done)). Team rule that follows: `379d933`.

The PA3 deadline regression, the PA4 foreign-key test and the PA4 C2 redirect above give Cường three documented incidents across two milestones. The planned R1 and demo-clock red runs also show the test-first gates in action.

### PA6 campaign validation and application contracts

On 26 December, the new R1 tests in `f110019` sent `qaLabel` in an otherwise valid draft and publication. Both received 200 instead of 400. The strict 02 replay failed too. From `src/` with a disposable PostgreSQL 17 database, the focused command was

```sh
node --test --test-concurrency=1 server/test/seed.test.mjs server/test/foundation-contract.test.mjs
```

It passed 11/14 before `6053f7b` and 14/14 after it. The shared validator now enforces the supported-fields rule at the campaign, department and position levels before any writes. For both operations, test the refusal, reread the draft, public snapshot and interview setup, then verify a valid write.

The original strict checker on a bare seed reported 16/18 for 04, 1/5 for 08 and 0/2 for 09. The [three additional tests](../../src/server/test/application-contract.test.mjs) passed on their first run. Each uses a fresh seed. For 04 the test compares the CSV and PDF with the documented bytes in addition to checking the HTTP examples. For 08 and 09 it runs the prerequisite requests through the unmodified checker with strict values. Running the 09 test alone also passed. These are local results. The original checker still needs the setup requests and cannot compare binary downloads as JSON.

### PA6 browser regressions

The 26 December audit on `bf3e3bf` found that two Executive windows could publish a decision visible in only one of them. The first window counted a single result and sent an empty object. The API published both. Screening could also discard a note and a duplicate application required a reload.

All ten [Express regressions](../../src/checks/express-pa6.mjs) in `d9854b9` failed on the previous implementation. An intermediate build passed nine. Escape opened and immediately dismissed the discard dialog. The mock walkthrough also caught ambiguous labels on the filter group. The repair in `193da4d` kept the existing keyboard and search checks. All ten Express cases and the mock walkthrough then passed locally. The 51-record case created 48 additional applications through the API, shortlisted each and found 51 distinct IDs across the pages.

**Review rule.** Check the saved state in another window and inspect the outgoing IDs for bulk actions. The confirmation list, the request and the notification recipients must refer to the same applications. In the two-window test A01 was published and A03 stayed private. A separate local check changed the decision for A01 while the dialog was open. The client requested a fresh review and sent no publication request. The API accepts IDs, so the read and publication are separate operations.

## 6. Human gates

On 5 December Quang supplied the review rule in the root AGENTS.md, reviewed the failing C2 test, and committed it separately in `15a228a` before requesting the repair. [C2 session expiry](#c2-session-expiry) records the local results.

For the foundation handoff Quang authorized Codex to make small commits and requested one grouped review. Codex pushed the browser and lifetime checks, the narrowly scoped auth fix and the handoff documentation. The test browser published only into its disposable schema. [Scope decision](../PA4/brief.md#2026-12-05--foundation-handoff-for-one-member-review)

Quang personally approved placing Student B's A09 in the rejected state and declined Codex's earlier submitted-state proposal. This keeps the shortlist and outstanding screening work consistent with the PA3 walkthrough. See the dated PA4 brief and AI log entry, and the contract in `1d2833d`.

In PA3 Quang supplied the final review and the team retained the scoring decision. Cường explicitly rejected an extra schedule-export endpoint and kept the existing browser CSV export. These decisions are recorded in the [PA3 AI log](../PA3/AI-LOG.md), in the final review and the interview scheduling entries respectively.

For the 5 December foundation audit, Quang authorized routine commits and pushes on `pa4/backend` and reserved shared decisions for human review. On 6 December he extended the root agreement to all members. The responsible member reviews feature decisions, and affected owners agree on cross-module work. Members control pushes to `main`, shared database resets or migrations, the submission tag and actions on real CVs, schedules and outcomes. The tests use disposable data. [Audit delegation](../PA4/brief.md#2026-12-05--final-foundation-audit) · [Current team decision](../PA4/brief.md#2026-12-06--team-rules-documentation-language-and-s1)

**Thành, 6 December.** Thành chose to commit his C5–C7 and C11 work under his own name and to set aside an earlier full-server draft (an unpushed bundle built on 5 December) so that each owner builds their own module. Claude committed only on the local branch `pa4/thanh`; pushing it, opening the pull request and merging to `main` stay with Thành. Three cross-owner edits wait for Quang's review on that pull request: the `notifications` table in `schema.sql`, its place in the seed's `TRUNCATE`, and `one()` exported from `applications.mjs`. The format gate covers only Thành's four files because reformatting the other 46 files touches every owner's code; that decision, and the choice between per-file and single-run contract replay, are left to the team. The confirmed schedule and A01 assessment in `server/test/outcomes.test.mjs` are written to the test schema, never through a real confirmation or a real outcome publication.

**Log reconciliation (Thành, 6 December).** `pa/PA3/AI-LOG.md` was compared with the `AI-LOG.md` inside the PA3 hand-in ZIP (`24127336-24127523-24127540_97.zip`): the text is identical once two Windows line endings in the ZIP copy are ignored, and the ZIP's own commit `a99e59e` holds the same blob as the repository (SHA-256 of the committed file `26179c70…`). `pa/PA2/AI-LOG.md` is byte-identical to `AI-LOG.md` at the PA2 submission commit `b297635`; the PA2 ZIP itself was not available for this check. No earlier entry was edited; corrections stay as new dated entries.

**Cường, 7 December.** Three steps in C8–C10 cannot be undone with one command, and Cường ran each one:

| Step | Why it cannot be undone | Who ran it | Where it is recorded |
| --- | --- | --- | --- |
| Confirming the schedule (R7) | The schedule becomes read-only, setup and screening writes return `409 LOCKED`, and there is no unconfirm endpoint. | Tests confirm only in their own disposable schema; on the shared demo database only Cường confirms. | AGENTS.md, "Decisions and version control" rule 2 ("actual schedule confirmations") |
| Reseeding the demo database (`npm run seed`) | It wipes all data. | Only Cường, on Cường's own demo database; the assistant runs seeds only inside disposable test schemas or databases. | AGENTS.md rule 2 ("shared database resets") |
| Restarting Express with a different `JWT_SECRET` (S2 manual check) | Every user is signed out. | Cường stopped and restarted the server in Cường's own terminal; the assistant only ran a read-only request script and never read or printed the secret. | [PA4 AI log](../PA4/AI-LOG.md), "2026-12-07 — Manual browser test of C8–C10 (Cường)" |
| Fixing another owner's module (NUL 500s in auth, campaigns, applications, notifications) | It changes code the owners must explain in PA6 | Cường decided after informing Quang and Thành, and committed red test `ae5b084` and fix `373980f` by hand | the two commit messages; the AI log |
| Handing in the PA4 zip | A submission cannot be withdrawn after the deadline | The assistant built and checked the marking folder (layout commit `8c07c44` on local branch `submit/pa4-final` in `../submit-pa4/ClubFlow`); Cường submits the zip | this section; the layout commit |

Cường made every C8–C10 commit after reading the diff, as the commit author shows. One exception: at Cường's request the assistant merged pa4/thanh into this work and committed it (`42f5dfa`, later amended by Cường into `6ac6232`; see the AI log entry 'Merge pa4/thanh into one build'). Pushes to `main` and the `final` tag belong to Quang (AGENTS.md rule 2). No `.env` file has ever been committed: `git log --all --oneline -- '*.env' ':(glob)**/.env'` prints nothing.

In C8–C10 the assistant proposed and Cường decided. Cường kept every product and contract choice instead of delegating it, because Cường must explain and defend them in PA6: what generation reports when no free slot remains (PA3 brief, Round 1b; [PA3 AI log](../PA3/AI-LOG.md), "2026-11-30 — Round 1b: contract review fixes (Nguyễn Thái Cường)"), which refusals the routes return, when to confirm the schedule, and which audit findings to fix for PA4 and which to leave as handoff items. The [PA4 AI log](../PA4/AI-LOG.md) records these decisions in Cường's 7 December entries:

- "By hand: Cường answered the contract questions in Prompt 1b, reviewed the red run and committed `58bd116`." (R5/R6 schedule tests before implementation)
- "By hand: Cường reviewed and committed `1d810c2`. The ten confirmation tests passed." (R7 confirm and store interviews in one transaction)
- "By hand: Cường approved the contract change as owner ("Agreed by Cường (owner); Quang and Thành informed.") and committed the test and the contract separately." (Contract replay alone on a fresh seed, and the contract change)
- "By hand: Cường chose the findings to fix and committed tests and fix separately." (Code audit (A1) and hardening)
- "Rejected: The reviewer's brief asked for `409 NO_DRAFT` on a confirmation before any generation. The assistant refused, because 06-schedule.md lists no `NO_DRAFT` for confirm and its mock answers `SCHEDULE_NOT_READY`. We kept `SCHEDULE_NOT_READY`, and the reviewer agreed the brief was wrong." (R7 confirm and store interviews in one transaction)

## 7. What we would change

We would enable the shared test workflow at the first milestone that has a runnable command, so later contributors can trace a regression from its first failing push to its fix. The team already had runnable PA3 tests before this workflow was enabled during PA4.
