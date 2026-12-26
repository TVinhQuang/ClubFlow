# ClubFlow Express backend

## Team

- Trần Vinh Quang, 24127523 — seed, authentication and database foundation.
- Lê Tấn Thành, 24127540 — applications, CVs and outcomes.
- Nguyễn Thái Cường, 24127336 — scheduling and interview assessments.

## Run the seed milestone

Use Node 22.12 or later and a PostgreSQL 17 database for ClubFlow. From the application folder, enter `server/`, run `npm ci --ignore-scripts`, copy `.env.example` to `.env` and set the following values:

| Variable | Meaning |
| --- | --- |
| DATABASE_URL | Connection URL to the project's PostgreSQL database. The seed transaction restores the ClubFlow tables in the connection's schema. |
| PORT | HTTP listener port, normally 3001. |
| JWT_SECRET | A private signing key supplied by the operator. An empty value prevents startup. |
| APP_TODAY | Vietnam-local starting minute, normally `2026-11-30T12:00`. The approved clock contract uses it on each seed. |
| UPLOAD_DIR | Private storage for submitted CVs, outside the source tree. Seeded records use the bundled sample PDF. |

Run `npm run seed`, then `npm start`. In a second terminal run `npm test` from `server/` with a connection that can create a temporary test schema. Tests start their own HTTP server and isolate their data from the seeded application. Re-running the seed restores the demo records and removes uploaded PDFs previously recorded by those applications.

## Data model for this milestone

The migration rehearsal in `server/test/foundation-contract.test.mjs` writes a private draft and advances the clock in an isolated PG17 schema. It runs `server/src/migrate.mjs` twice and reads back the exact draft, public campaign, application list and clock after each run. From `server/` run `node --env-file-if-exists=.env --test test/foundation-contract.test.mjs`. This covers repeated migration of an existing seeded database. [Migration and persistence run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47543954390/job/145748237950)

The schema lives in `server/src/schema.sql`. All nine applications reference an applicant and a position in the same campaign. The six PA3 fixture applicants behind A03–A08 have applicant records without login passwords. The five demo accounts sign in with the credentials below. A campaign owns the numeric application counter. Submission locks the campaign row and commits the increment and insert together, so duplicate or rolled-back writes do not consume the next number. Only the Executive projection selects the screening note.

| Table | Fields and relationships used by the team |
| --- | --- |
| users / applicants | A user has an ID, role, unique email and optional password hash. An applicant's ID references a user with the applicant role. |
| campaigns | Holds draft and published campaign JSON, interview setup, generated schedule draft, confirmation flag and per-campaign application counter. |
| positions | A stable ID belongs to one campaign. Inactive positions remain readable through historical applications. |
| applications | Each ID belongs to one applicant and campaign position. The row holds profile, status, note, CV key, and outcome. The applicant/position pair is unique within the campaign. |
| interviews | The application ID identifies the interview. The row links its interviewer and stores the room, times and assessment. |
| demo_clock | A single row holds the selected Vietnam-local minute. The primary key and check constraint allow only the key `true`. |
| notifications | One row per published outcome: `seq` (primary key) and `id` (`notif-<seq>`), the owner `user_id` → users, `application_id` → applications, title, message, outcome, `read`, `created_at` (demo-clock minute). Added by Thành with `CREATE TABLE IF NOT EXISTS`, so `npm run migrate` upgrades an existing database; `npm run seed` truncates it with the other tables. |

### Schedule draft and interviews (C8–C10)

`campaigns.schedule_draft` is a jsonb document `{settings, rows, savedAt, needsRegeneration, confirmedAt}`. `settings` is the `{date, windowStart, windowEnd, duration}` of the last generation. `rows` holds only placed rows, each `{applicationId, startsAt, endsAt, roomId, interviewerId}`. `savedAt` and `confirmedAt` are demo-clock minutes. Generation also writes `duration` to `campaigns.setup.settings`, the C4 configuration. A C4 change sets `needsRegeneration`, and save and confirm then answer `409 SCHEDULE_STALE`. The draft is written by `server/src/schedule.mjs` inside a transaction that locks the campaign row with `SELECT … FOR UPDATE`. A confirmed campaign answers `409 LOCKED` before anything is written.

`state`, `reason`, `conflicts` and `warnings` are never stored. Every read computes them from the stored rows, the Shortlisted applications and the C4 setup with the shared rules in `shared/schedule.js`, the same module the mock uses. A later screening decision or setup change therefore shows on the next read.

The `interviews` table holds confirmed interviews only. Confirmation writes it once, in the same transaction that sets `campaigns.confirmed` and `schedule_draft.confirmedAt`: one row per placed row of a Shortlisted application, with `application_id`, `interviewer_id` (a foreign key to `users.id`), `room_id`, `starts_at` and `ends_at`. An application rejected after the draft was saved gets no interview. The C4 interviewer IDs must therefore be user IDs; the seed's `iv-content` and `iv-comms` are. `interviews.assessment` is a jsonb document `{interviewerId, interviewerName, rating, recommendation, summary, submittedAt}`. The assigned interviewer writes it once, under a `FOR UPDATE` lock on the interview row (`server/src/interviews.mjs`).

## Demo clock on Express

### Using the Executive screen

Use an isolated demo database. In the Executive workspace, open **Đồng hồ demo** near the breadcrumb. A preset fills the Vietnam time field. **Áp dụng thời gian** sends the change to Express for everyone using that database. Time can only move forward.

1. Finish the applications first. Choose **Sau hạn nộp** to move one minute past the published deadline. With the seed this is 22:01 on 30 November. Check the schedule, resolve conflicts and finish screening before confirming.
2. Once the schedule is confirmed, choose **Sau phỏng vấn**. This uses the last confirmed interview end plus one minute. Refresh the interviewer windows before entering assessments.

The label records the last successful change in this window. Reloading clears the label and leaves the stored minute intact. A custom minute is also available. The clock keeps the existing role and workflow checks. It cannot confirm a schedule, submit an assessment or publish an outcome.

### Persistence and API checks

For an existing database, run `npm run migrate` in `server/`. The migration initializes a missing clock from `APP_TODAY` and preserves an existing selection. A seed resets the clock alongside the nine applications in the same transaction. Both commands default to `2026-11-30T12:00` when the variable is omitted. Express reads the minute from PostgreSQL on each business operation.

Sign in as Executive and send `PATCH /api/demo/clock` with `{"now":"2026-11-30T22:01"}`. A conditional PostgreSQL update compares and writes the minute together, so concurrent requests cannot move it backwards. Application submission reads and locks the clock while it checks the deadline and records the submission. The interview detail query compares the scheduled end with the same clock. Cường can use `SELECT minute FROM demo_clock WHERE singleton FOR SHARE` inside the C9 confirmation and C10 assessment transactions. JWT expiration uses wall time.

From `server/`, run `node --env-file-if-exists=.env --test test/demo-clock-access.test.mjs test/demo-clock.test.mjs` with a disposable PostgreSQL 17 database. For an independent replay, stop the demo server, seed, restart and run `node checks/contract-check.mjs --base http://localhost:3001 --only 00-demo-clock.md --strict-values` from the application root. [Clock examples](docs/api/00-demo-clock.md) · [Test evidence](../pa/PA5/HARNESS.md#express-clock-before-implementation)

## Campaign publication (R1)

For an existing database, run `npm run migrate` from `src/server/` before starting the updated server. This copies the previous public campaign to its initial draft and preserves applications and CVs. A new demo database gets both snapshots through the usual `npm run seed`.

Sign in as `exec`, read `GET /api/campaigns/current/draft`, and use its `campaign` object for both writes. Save an empty campaign name with `PUT /api/campaigns/current/draft` and read the public campaign at `GET /api/campaigns/current`. Only the editor should show the empty name. Publishing that draft with `POST /api/campaigns/current/publish` should return HTTP 400 with an error under `error.fields.name`. Restore a complete name and publish again. The public and editor reads should then show the same campaign. See the [campaign contract and complete examples](docs/api/02-campaigns.md).

The [shared validator](shared/validation.js) checks allowed keys at every level before the server changes interviewer assignments, positions or campaign snapshots. Adding `qaLabel` to an otherwise valid body returns `400 VALIDATION` with `error.fields.qaLabel` on both writes. Nested keys return paths such as `departments.0.positions.0.internalNote`. This change requires no schema migration and leaves existing snapshots untouched. The [R1 tests](server/test/seed.test.mjs) exercise both refusals and successful writes.

## Interview setup (C4)

Run `npm run migrate` from `src/server/` on an existing database. With a seeded Express server running on port 3001, sign in as `exec` and read `GET /api/campaigns/current/interview-setup`. It returns the rooms, interviewers, availability slots, positions from the working campaign draft, current settings and confirmation flag. Send only the `settings` object to `PUT` on the same path. Its duration may be 15, 20 or 30 minutes. To replay the two [contract examples](docs/api/03-interview-setup.md) on a fresh demo seed, run this from `src/`:

```sh
node checks/contract-check.mjs --base http://localhost:3001 --only 03-interview-setup.md --strict-values
```

Cường can read the configuration for C8 from `campaigns.setup.settings` in the campaign JSON document (`setup->'settings'` in SQL). A new seed has no generated schedule. When C8 generates one, it should take the same campaign row lock and store the schedule in `campaigns.schedule_draft` with `needsRegeneration: false`. A subsequent settings change sets this flag and preserves the generated rows. C8 can then display the old draft and require regeneration before saving or confirming it.

## Seed and role checks

Quang approved A01–A08 from PA3, plus A09 for Student B (Content, rejected). The first successful new submission starts at A10. Student A owns A01 and A02. The initial screening note on A01 is exactly:

> A01 screening: verify the writing sample at interview.

For S4, sign in as `exec` and request `GET /api/applications/A01` to read that note. As `studentA` the same request succeeds and the key `internalNote` is absent. As `studentB`, `GET /api/applications/mine` returns A09 only and `GET /api/applications/A01` is forbidden. An interviewer only reads CVs belonging to their confirmed assignments. No applicant or interviewer response includes the screening note field or its value.

## Demo accounts

| Name in examples | Role | E-mail | Password |
| --- | --- | --- | --- |
| exec | executive | exec@clubflow.test | exec-demo |
| studentA | applicant | studenta@clubflow.test | studenta-demo |
| studentB | applicant | studentb@clubflow.test | studentb-demo |
| int-content | interviewer | int-content@clubflow.test | int-content-demo |
| int-comms | interviewer | int-comms@clubflow.test | int-comms-demo |

## Rules and checks

Paths below are relative to the application root. Run `npm test` from `server/` with a disposable PostgreSQL 17 database. For contracts 00–03, run `node --env-file-if-exists=.env --test test/foundation-contract.test.mjs` there. The strict checker verified 3 clock, 2 sign-in, 6 campaign and 2 setup examples. Each file started from its own fresh seed. The C4 persistence case also saved a 30-minute duration and read it after restarting Express on the same data. S1, S2 and S3 passed in the same server job. [PostgreSQL 17 run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47539701310/job/145734957097)

| ID | Server implementation | Evidence or integration handoff |
| --- | --- | --- |
| R1 | `server/src/campaigns.mjs`, `shared/validation.js` | `R1 invalid publication reports field errors and preserves both draft and public campaign`; see the campaign publication walkthrough above. |
| R2 | `server/src/applications.mjs`, `shared/validation.js` | `R2 a statement over 300 words, an unknown slot or a missing field is refused and nothing is stored; a complete one gets A10`; `R2 a CV of 5 MB plus one byte is refused with fields.cv; one of exactly 5 MB is accepted` (Thành, `server/test/applications.test.mjs`); `R2 intake accepts submissions at the deadline and refuses them one minute later` (Quang, `demo-clock.test.mjs`). |
| R3 | `server/src/applications.mjs`, `server/src/schema.sql` | `R3 second application for the same position returns 409 with the id of A01; another position is allowed` (Thành): A01 and A09 are named, and Student B's Communications application is accepted. The seed concurrency test covers one new ID and one duplicate. |
| R4 | `server/src/applications.mjs` | `R4 a decision on A01 leaves A02 as it was and the note stays on A01` (Thành). |
| R5 | `server/src/schedule.mjs` (`POST /api/campaigns/:id/schedule/generate`), `shared/schedule.js` (`settingsErrors`, `generateRows`, `evaluateRows`) | `server/test/schedule.test.mjs`: `R5 generate places only Shortlisted applications with an assigned interviewer, a free room and the campaign duration`, `R5 every interview of a draft lasts the one campaign duration, which generate writes to C4`, `R5 generate never puts the same student in two overlapping interviews`, `R5 an application that cannot be placed is Unassigned with its reason`, `R5 generate refuses an invalid window or duration with 400 per field`. `server/test/schedule-confirm.test.mjs`: `R5 generate with no Shortlisted application returns 409 NO_SHORTLISTED`. `server/test/schedule-contract.test.mjs`: `R5 R6 R7 replay 06-schedule.md against a freshly seeded Express server`. [Requests](#reproduce-r5r8-and-s4-scheduling-and-assessments) |
| R6 | `server/src/schedule.mjs` (`GET` and `PUT /api/campaigns/:id/schedule`), `shared/schedule.js` (`rowsErrors`, `placeRows`, `evaluateRows`) | `server/test/schedule.test.mjs`: `R6 moving A01 and A02 both to 09:00–09:20 makes both Conflict naming each other`, `R6 one interviewer given two interviews at once makes both Conflict`, `R6 one room given two interviews at once makes both Conflict`, `R6 PUT refuses an interviewer of another position, an unknown room and a start off the draft grid with 400 per row field`, `R6 PUT before any generation returns 409 NO_DRAFT`, `R6 a saved schedule survives a server restart`. `server/test/schedule-confirm.test.mjs`: `R6 broken JSON on generate and PUT returns 400 BAD_JSON, not 500`. `server/test/schedule-hardening.test.mjs`: `R6 a body that is not an object returns 400 BAD_JSON even after confirmation`, `R6 more rows than Shortlisted applications is refused with one rows error`. [Requests](#reproduce-r5r8-and-s4-scheduling-and-assessments) |
| R7 | `server/src/schedule.mjs` (`POST /api/campaigns/:id/schedule/confirm`; `blockingApplications` in `shared/schedule.js`). The lock on other writes: campaign/setup writes in `server/src/campaigns.mjs`, screening in `server/src/applications.mjs` | `server/test/schedule-confirm.test.mjs`: `R7 confirmation is refused while a Conflict remains, naming the applications, and nothing changes`, `R7 confirmation is refused for an Unassigned application or an availability warning`, `R7 confirmation is refused while applications are open`, `R7 confirmation is refused while an application awaits review`, `R7 confirmation is refused for a stale draft`, `R7 a successful confirmation stores the interviews and survives a restart`, `R7 after confirmation the campaign, the setup, the applications and the schedule are locked`. `server/test/schedule-hardening.test.mjs`: `R7 an application rejected after the draft was saved is not confirmed`, `R7 two confirmations at the same time: exactly one succeeds`. Contract replays of 06 and 07 (see R5 and R8). [Requests](#reproduce-r5r8-and-s4-scheduling-and-assessments) |
| R8 | Assessment: `server/src/interviews.mjs` (`POST /api/interviews/:applicationId/assessment`), `shared/schedule.js` (`assessmentErrors`). Outcomes and publication: `server/src/outcomes.mjs` | Assessment, `server/test/interviews-assessment.test.mjs`: `R8 the assigned interviewer submits one assessment after the interview ends`, `R8 no assessment before the schedule is confirmed`, `R8 an applicant or a missing token cannot submit an assessment`, `R8 an unknown or unscheduled application returns 404`, `R8 the assessment survives a restart and reaches the Executive`. `server/test/schedule-hardening.test.mjs`: `R8 a NUL character in the assessment summary returns 400 per field`, `R8 two assessments at the same time: exactly one is stored`. `server/test/schedule-contract.test.mjs`: `R8 S4 replay 07-interviews.md against a freshly seeded Express server`. [Requests](#reproduce-r5r8-and-s4-scheduling-and-assessments) Outcomes (Thành): `R8 an outcome needs a Shortlisted application with an assessment and a pass or fail value`, `R8 publishing shows the result to the applicant with one notification; repeating it adds nothing and locks the outcome`, `R8 publication checks its body and role, …`, `C11 notifications are read and marked only by their owner and survive a restart without seeding` (`server/test/outcomes.test.mjs`, confirmed and assessed state written to the test schema until C8–C10 merge). |
| S1 | `server/src/auth.mjs`, `server/src/applications.mjs` (`listQuery`, `filteredRows`, CSV export) | The four S1 HTTP regressions cover typed inputs, filter allowlists, exact account selection and literal list matches. Run them with the [security test command](#reproduce-s1s3). CSV export (Thành): `S1 CSV export keeps the filtered list order across pages, refuses unsupported values and treats input as data` and `S1 CSV export neutralizes cells that a spreadsheet would run as formulas`. |
| S2 | `server/src/auth.mjs`, `server/.env.example` | `S2 the server answers HTTP with a configured key and refuses startup without JWT_SECRET`, plus the history search below. |
| S3 | `server/src/start.mjs`, `client/vite.config.js` | `S3 public and authenticated responses expose no cross-origin access to an unapproved site`. Browser clients use the same-origin proxy. |
| S4 | `server/src/applications.mjs`, `server/src/interviews.mjs`, `server/src/schedule.mjs`, `server/src/outcomes.mjs` | `S4 Executive sees the exact note; other roles cannot obtain its key or contents` (Quang). Schedule and interviewer access: `server/test/schedule.test.mjs`: `S4 only the Executive reaches the schedule endpoints`. `server/test/schedule-confirm.test.mjs`: `S4 only the Executive can confirm the schedule`. `server/test/interviews-assessment.test.mjs`: `S4 int-comms cannot read or assess A01`, `S4 an interviewer lists only the interviews assigned to them`, `S4 the A01 screening note never reaches an applicant or an interviewer`, `S4 opening another interviewer's confirmed interview returns 403 FORBIDDEN`. [Requests](#reproduce-r5r8-and-s4-scheduling-and-assessments) Thành: `S4 studentB cannot read A01, open its CV, list or export applications, or screen; nothing changes`, `S4 without a token a CV is 401; studentA cannot screen; the A01 note is in no answer to Student A`, `S4 after publication the A01 note and the assessment appear in no answer to Student A`. |
| S5 | `server/src/applications.mjs`, `server/src/storage.mjs` | `S5 an HTML file named cv.pdf is refused; a real PDF named ../../index.js is stored under a server-made name` (Thành) and the 5 MB + 1 case in R2. The server decides on the first bytes (`%PDF-`), not the name or declared type, keeps only the base name for display and serves CVs with `nosniff`. |

### Reproduce S1–S3

From `server/` with the disposable PG17 connection, run `node --env-file-if-exists=.env --test test/security.test.mjs test/auth-http.test.mjs`. The S1 HTTP cases send ordinary punctuation and wrong JSON types to both login fields and literal punctuation to all six list parameters. They check field errors, empty matches, a fresh successful sign-in and the unchanged nine-row result. The login query binds its argument. The list uses fixed SQL and sorts or filters by allowed inputs. The exact SQL-injection payloads from the rubric and CSV export have no HTTP result in this evidence. [Security regression run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47543452683/job/145746680350)

| Additional regression in `server/test/security.test.mjs` | HTTP evidence checked in an isolated test schema |
| --- | --- |
| `S1 sign-in selects the exact account for a quoted email address` | A fictional address containing an apostrophe and a plus sign signs in as Student B. A near-match address or a wrong password receives 401. The accepted session reads only A09. |
| `S1 list search matches percent and underscore literally among similar profiles` | Three otherwise similar majors give distinguishable results. A shared search finds A01–A03, a search containing a percent sign finds A01 and A03, and the full punctuated value finds only A01. The complete list is identical before and after the searches. |

Both cases passed on their first hosted run. The email lookup passes the normalized address as a separate PostgreSQL parameter. The list reads with fixed SQL and applies search as a literal substring in JavaScript. Coverage of the rubric's exact attack strings remains open. Thành owns the filter and access checks when the Express CSV export is ready. [First PostgreSQL run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47546426451/job/145755954473) · [CSV acceptance criteria](../pa/PA4/README.md#foundation-handoff-to-thành-and-cường)

- **S1.** Sign in as `exec` using the [login example](docs/api/01-auth.md). Send `GET /api/applications?search=A01&positionId=position-content&sort=oldest` with that token and expect only A01. Repeat with `search=O%27Neill` and expect zero applications on the seed. With `sort=archived` expect 400 and `error.fields.sort`. The login query binds the email with `$1`; the current list query uses fixed SQL and applies allowed sort keys in JavaScript. These cases exercise literal text and validation in the implemented list.
- **S2.** From `server/`, run `node --test test/startup-security.test.mjs`. The test starts real Express processes, supplies an ephemeral signing key to one, removes it from the other and checks its startup diagnostic. It runs without a configured database. For the history review, fetch the team branches and run the commands below from the Git root in Git Bash. Inspect any candidate in private. The review produces commit IDs and paths only.
- **S3.** Request `GET /api/campaigns/current` with `Origin: http://attacker.example`. Expect 200 and the seeded campaign. The response must withhold permission for that origin and the wildcard. Repeat on `/api/campaigns/current/draft` with the Executive token. An OPTIONS preflight for PUT from the same origin must also withhold permission.

```sh
git fetch origin
git log --all --full-history --root -m --format=%h --name-only -- '.env' ':(glob)**/.env' '.env.*' ':(glob)**/.env.*' 'marking.env' ':(glob)**/marking.env' ':(exclude,glob)**/.env.example' ':(exclude).env.example'
git log --all --full-history --root -m --format=%h --name-only -G 'postgres(ql)?://[^[:space:]/@:]+:[^[:space:]/@]+@|-----BEGIN (RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----'
git log --all --full-history --root -m --format=%h --name-only -G "JWT_SECRET[[:space:]]*[:=][[:space:]]*[\"'][^\"']+[\"']|^[[:space:]]*(export[[:space:]]+)?JWT_SECRET=[a-zA-Z0-9_+/=-]+[[:space:]]*$|JWT_SECRET[[:space:]]*(\\|\\||\\?\\?)[[:space:]]*[\"'][^\"']+[\"']|jwt\\.sign\\([^,]*,[[:space:]]*[\"'][^\"']+[\"']"
```

On 5 December the initial scan of 75 reachable commits returned no candidates. The handoff review covered 86 commits through `86064ef`. The final foundation audit repeated the scan across nine remote branches and 93 reachable commits through `27e13ce`. The environment-file and connection-string/private-key searches returned no candidates. The JWT expression matched the workflow added in `c7e96fe`. That line calls `openssl rand -hex 32` at runtime to generate a fresh key for the CI process. Repeat on the final submission refs.

### Reproduce R5–R8 and S4 (scheduling and assessments)

From `server/` with a disposable PostgreSQL 17 database, run the five files together. On 7 December they passed 40/40 at `a54ceac`:

```sh
node --env-file-if-exists=.env --test test/schedule.test.mjs test/schedule-confirm.test.mjs test/interviews-assessment.test.mjs test/schedule-contract.test.mjs test/schedule-hardening.test.mjs
```

To replay the contract by hand, stop the server, run `npm run seed` and start it again before each check below. From `src/`, `node checks/contract-check.mjs --base http://localhost:3001 --only 06-schedule.md --strict-values` passed 12/12 and the same command for `07-interviews.md` passed 20/20, each alone on a fresh seed. `{{token:exec}}` and the other tokens come from `POST /api/auth/login` with the demo accounts above. The answers below were recorded from Express on a fresh seed on 7 December. `…` marks fields left out here; the contract files show them in full.

**Set-up.** R5, R6 and R7 start with the [set-up of 06-schedule.md](docs/api/06-schedule.md#set-up-from-a-fresh-seed): A01 shortlisted, A05, A07 and A08 rejected, clock at `2026-11-30T22:01`. R8 and S4 start with the [set-up of 07-interviews.md](docs/api/07-interviews.md#set-up-from-a-fresh-seed), which also generates, saves the A01 09:40 draft and confirms it.

**R5. Generation follows the brief, and an unplaceable application is Unassigned with its reason.** After the 06 set-up, the full window places all four Shortlisted applications. The answer is the 200 example of `POST …/schedule/generate` in 06-schedule.md: A01 and A04 at 09:00, A03 at 09:20, A02 at 10:00. A one-slot window then leaves A02 and A03 Unassigned, and both stay Shortlisted:

```http
POST /api/campaigns/campaign-media-2026/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-12-01","windowStart":"09:00","windowEnd":"09:20","duration":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"settings":{"date":"2026-12-01","windowStart":"09:00","windowEnd":"09:20","duration":20},…},"rows":[{"applicationId":"A01",…,"startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T09:20",…,"state":"proposed","reason":null,"conflicts":[],"warnings":[]},{"applicationId":"A02",…,"startsAt":null,"endsAt":null,…,"state":"unassigned","reason":"Không có khung giờ chung giữa ứng viên và người phỏng vấn trong khung giờ đã chọn.","conflicts":[],"warnings":[]},{"applicationId":"A03",…,"startsAt":null,"endsAt":null,…,"state":"unassigned","reason":"Không còn người phỏng vấn hoặc phòng trống vào các khung giờ phù hợp.","conflicts":[],"warnings":[]},{"applicationId":"A04",…,"startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T09:20",…,"state":"proposed","reason":null,"conflicts":[],"warnings":[]}],…,"confirmed":false}
```

**R6. An edit is rechecked, and both applications of a conflict name each other.** After the 06 set-up and the full-window generation, Student A's A01 and A02 both move to 09:00–09:20, with different rooms and interviewers:

```http
PUT /api/campaigns/campaign-media-2026/schedule
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows":[{"applicationId":"A01","startsAt":"2026-12-01T09:00","roomId":"room-i23","interviewerId":"iv-content"},{"applicationId":"A02","startsAt":"2026-12-01T09:00","roomId":"room-i24","interviewerId":"iv-comms"},{"applicationId":"A03","startsAt":"2026-12-01T09:20","roomId":"room-i23","interviewerId":"iv-content"},{"applicationId":"A04","startsAt":"2026-12-01T09:20","roomId":"room-i24","interviewerId":"iv-comms"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{…},"rows":[{"applicationId":"A01",…,"startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T09:20",…,"state":"conflict","reason":"Trùng ứng viên với A02.","conflicts":[{"applicationId":"A02","kind":"applicant"}],…},{"applicationId":"A02",…,"startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T09:20",…,"state":"conflict","reason":"Trùng ứng viên với A01.","conflicts":[{"applicationId":"A01","kind":"applicant"}],…},{"applicationId":"A03",…,"state":"proposed",…},{"applicationId":"A04",…,"state":"proposed",…}],…,"confirmed":false}
```

**R7. Confirmation is refused with the applications to fix, succeeds on a valid draft, and then locks the schedule and C4.** Continuing from the R6 state:

```http
POST /api/campaigns/campaign-media-2026/schedule/confirm
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"SCHEDULE_NOT_READY","message":"Còn hồ sơ có lịch phỏng vấn chưa hợp lệ.","fields":{"A01":"Trùng ứng viên với A02.","A02":"Trùng ứng viên với A01."}}}
```

Save the valid rows of 06-schedule.md (A01 at 09:40 in I.23; the last `PUT` example there, answered 200 with four `proposed` rows), then confirm again:

```http
POST /api/campaigns/campaign-media-2026/schedule/confirm
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{…,"confirmedAt":"2026-11-30T22:01",…},…,"rows":[{"applicationId":"A01",…,"startsAt":"2026-12-01T09:40","endsAt":"2026-12-01T10:00",…,"state":"proposed",…},…],…,"confirmed":true}
```

The same valid save, and the unchanged C4 settings of [03-interview-setup.md](docs/api/03-interview-setup.md), are now refused:

```http
PUT /api/campaigns/campaign-media-2026/schedule
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows":[{"applicationId":"A01","startsAt":"2026-12-01T09:40","roomId":"room-i23","interviewerId":"iv-content"},{"applicationId":"A02","startsAt":"2026-12-01T10:00","roomId":"room-i23","interviewerId":"iv-comms"},{"applicationId":"A03","startsAt":"2026-12-01T09:20","roomId":"room-i23","interviewerId":"iv-content"},{"applicationId":"A04","startsAt":"2026-12-01T09:00","roomId":"room-i24","interviewerId":"iv-comms"}]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"LOCKED","message":"Lịch đã xác nhận. Đợt tuyển hiện chỉ đọc.","fields":{}}}
```

```http
PUT /api/campaigns/campaign-media-2026/interview-setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"duration":20,"roomIds":["room-i23","room-i24"],"assignments":[{"interviewerId":"iv-content","positionIds":["position-content"],"slotIds":["slot-am1","slot-am2"]},{"interviewerId":"iv-comms","positionIds":["position-comms"],"slotIds":["slot-am1","slot-am2"]}]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"LOCKED","message":"Lịch đã xác nhận. Đợt tuyển hiện chỉ đọc.","fields":{}}}
```

**R8. One assessment, by the assigned interviewer, after the interview ends.** After the 07 set-up the clock is still `2026-11-30T22:01`, and A01 runs 09:40–10:00 with int-content:

```http
POST /api/interviews/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating":4,"recommendation":"pass","summary":"Trình bày mạch lạc, có ví dụ cụ thể."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"INTERVIEW_IN_PROGRESS","message":"Chỉ có thể gửi đánh giá sau khi buổi phỏng vấn kết thúc.","fields":{}}}
```

Advance the clock with `PATCH /api/demo/clock` and `{"now":"2026-12-01T10:00"}` as `exec` (200 `{"now":"2026-12-01T10:00"}`), then send the same request twice:

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"interview":{"applicationId":"A01","studentName":"Student A",…,"startsAt":"2026-12-01T09:40","endsAt":"2026-12-01T10:00",…,"assessment":{"rating":4,"summary":"Trình bày mạch lạc, có ví dụ cụ thể.","submittedAt":"2026-12-01T10:00","interviewerId":"iv-content","recommendation":"pass","interviewerName":"Võ Khánh Linh"},…,"canAssess":false}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"ALREADY_ASSESSED","message":"Buổi phỏng vấn này đã có đánh giá.","fields":{}}}
```

**S4. Interviewers reach only their own interviews; only the Executive confirms.** After the 07 set-up, A01 is assigned to int-content:

```http
GET /api/interviews/A01
Authorization: Bearer {{token:int-comms}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Buổi phỏng vấn này được giao cho người khác.","fields":{}}}
```

```http
POST /api/interviews/A01/assessment
Authorization: Bearer {{token:int-comms}}
Content-Type: application/json

{"rating":4,"recommendation":"pass","summary":"Trình bày mạch lạc, có ví dụ cụ thể."}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Buổi phỏng vấn này được giao cho người khác.","fields":{}}}
```

On a fresh seed, after the 06 set-up, an applicant cannot confirm:

```http
POST /api/campaigns/campaign-media-2026/schedule/confirm
Authorization: Bearer {{token:studentA}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Không có quyền truy cập.","fields":{}}}
```

An independent QA session on 7 December tested the merged build of `pa4/cuong-schedule` at `a54ceac` and `pa4/thanh` at `549a896`. It found no failure in C8–C10: R5 143/143, R6 15/15, R7 40/40, R8 67/67, S4 75/75 and persistence 16/16. Ten parallel confirmations and ten parallel assessments each stored exactly one. Its scripts and report stay outside the repository. The one C9 screen defect it found, QA-05, was fixed in `e0ed635`.

### Manual end-to-end check (C8–C10)

On 7 December Cường ran C8–C10 through the React build (`vite preview`) on Express and PostgreSQL 17. He then restarted the server without reseeding. The confirmed schedule, the four interviews, the assessments and the demo clock were unchanged: 10 API responses were byte-identical before and after the restart. After a restart with a different `JWT_SECRET`, every old token answered 401 `UNAUTHORIZED`. The UI returned to `/login` with "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." and went back to the same page after signing in. The scripts used stay outside the repository.

### Reproduce Thành's checks (C5–C7, C11)

From `server/` with the disposable PG17 connection: `node --env-file-if-exists=.env --test test/applications.test.mjs test/outcomes.test.mjs` (14 tests). Each test starts from a fresh seed. On a seeded server the same cases can be sent by hand:

- **R3.** As `studentA`, `POST /api/applications` for `position-content` with a valid form and a PDF: expect `409 DUPLICATE` with `fields.positionId` naming `A01`. As `studentB`, the same form for `position-comms`: expect `201` and `A10`.
- **S5.** As `studentB`, `curl -F "cv=@not-a-cv.html;filename=cv.pdf;type=application/pdf" …`: expect `400` with `fields.cv` and no new row. A real PDF sent with `filename=../../index.js;type=text/javascript`: expect `201`; the row's `cv_key` is a UUID and `GET /api/applications/<id>/cv` answers `application/pdf` with `X-Content-Type-Options: nosniff`.
- **S1 export.** As `exec`, `GET /api/applications/export?sort=name` lists the same IDs in the same order as the paged list; `?search=%27%20OR%20%271%27%3D%271` returns only the header row; `?sort=name%3B%20DROP%20TABLE%20applications` returns `400` with `fields.sort`; `studentA` and `int-content` get `403`, no token `401`.
- **R8 and C11.** After the C9 confirmation and the A01 assessment, `PATCH /api/applications/A02/outcome` returns `409 ASSESSMENT_REQUIRED`; A01 `pass` returns `200`; `POST /api/applications/outcomes/publish` with `{"applicationIds":["A01"]}` returns `publishedCount: 1`; Student A then reads `outcome: "pass"` and one unread `notif-1`; a second publish returns `0` and a later change to A01 returns `409 OUTCOME_PUBLISHED`.

`node checks/contract-check.mjs --only 04-applications.md` on a freshly seeded Express server answered all 18 examples as written, including the CSV export and the CV download (6 December, local PostgreSQL 16 test database). Files 08 and 09 follow 07 on the same server and replay once the C8–C10 endpoints are merged.

## Uploads and sign-in

`server/test/auth-http.test.mjs` calls all 14 protected method/path pairs implemented at this handoff. Nine credential conditions per route give 126 checks for 401 and the complete public error object. The conditions cover missing credentials, expiry, a different key, a missing signature on an HS256 session, a fixed anonymous unsecured JWT, altered payload bytes, each missing timestamp and a lifetime of 24 hours plus one second. The integrity test keeps the JSON readable and the role identical. An Executive login and a signed 24-hour session can read the draft. An authenticated Applicant receives the distinct 403 error. The HTTP test uses the running verifier. The separate unit test isolates the timestamp rule. The `alg: none` sample has empty claims. Its 401 proves rejection of that sample. The separate missing-signature case preserves a real login’s claims, and `auth.mjs` explicitly allows only HS256. [Test source](server/test/auth-http.test.mjs) · [Original PG17 regression](https://github.com/TVinhQuang/ClubFlow/actions/runs/47543452683/job/145746680350) · [Complete HTTP matrix](https://github.com/TVinhQuang/ClubFlow/actions/runs/47544606085/job/145750292738)

Express signs a 12-hour HS256 session and verifies its signature and expiration on protected routes. The middleware requires integer issue and expiry times, an issue time at or before the current wall clock and a positive lifetime of at most 24 hours. From the application root run `node --test server/test/session-lifetime.test.mjs` for the lifetime boundary. The seeded HTTP and browser suites cover normal issued sessions and signing in after a real key rotation. [Red and green evidence](../pa/PA5/HARNESS.md#session-lifetime)

Applicants send a PDF of at most 5 MiB. The server checks the PDF signature (`%PDF-`) before writing, does not trust the file name or declared type, and uses a generated UUID under `UPLOAD_DIR`; only the base name of the upload is kept as `cvFileName` for display. CVs are served as `application/pdf` with `nosniff` and `no-store`. Download access is checked for the owner, Executive or confirmed assigned interviewer. Seeded CVs use the bundled sample PDF. The client stores the signed session in `sessionStorage` so it survives reloads in the same tab. Signing out clears it. A 401 on an authenticated request also clears the current session, returns the user to sign-in with an expiry notice, and preserves the requested URL for re-login. [Local browser evidence](../pa/PA5/HARNESS.md#c2-session-expiry)

## Product owner decisions

Trần Vinh Quang approved the seed data and the shared demo clock as team decisions on 5 December. The clock contract gives only the Executive permission to advance time, resets it to `APP_TODAY` when seeding, and preserves the selected time in PostgreSQL across Express restarts. The course brief and PA4 rubric remain the assignment sources. The handoff cites Quang's recorded instructions for these two decisions. [Decision record](../pa/PA4/brief.md) · [Clock contract and examples](docs/api/00-demo-clock.md)

## Replaying the application contracts on PostgreSQL 17

From the application root (`src/` on the development branch), set `DATABASE_URL` to a disposable database and run

```sh
node --test server/test/application-contract.test.mjs
```

Each test seeds its own schema and starts Express. To select one file, insert `--test-name-pattern=08-outcomes` just after `--test`, using the relevant filename without its extension.

- [04](docs/api/04-applications.md#download-examples) checks all 18 examples and compares both downloads with the documented bytes. The course checker parses response bodies as JSON. Its strict mode flags both successful downloads when the answer block contains only headers.
- [08](docs/api/08-outcomes.md#replay-from-a-fresh-seed) runs 07 to screen, schedule and assess A01 before checking the five outcome examples.
- [09](docs/api/09-notifications.md#replay-from-a-fresh-seed) runs 07 and 08 to create the notification before checking both examples. For a manual replay, use the commands in each file once on the same fresh test server. Repeating setup after confirmation hits the schedule lock.

On 26 December the unmodified checker passed 72/72 in sequence by default and 70/72 with `--strict-values`. With `--only` and strict values on a fresh seed without prerequisites, the counts were 16/18, 1/5 and 0/2 respectively. The additional tests run in the existing server test suite. See the [local evidence](../pa/PA5/HARNESS.md#pa6-campaign-validation-and-application-contracts).

## Integration notes from 7 December 2026

State of the integrated build on 7 December 2026 (`pa4/integration`, CI green at `373980f`):

- `08-outcomes.md` and `09-notifications.md` pass only when replayed after 06 and 07 on the same server; alone on a fresh seed they answer 2/5 and 0/2 (owner Thành).
- `PUT /api/campaigns/:id/draft` and `POST /api/campaigns/:id/publish` store and publish fields the contract does not define; a NUL inside such a field still answers 500 (owner Quang). Every other NUL input answers 400 or 404 since `373980f`.
- With `--strict-values`, the CSV and PDF examples of `04-applications.md` (lines 239 and 252) are flagged because they show headers without a body; without the flag the file passes 18/18.
- The Executive UI does not show an assessment's rating or recommendation, the applicant's page does not show the interviewer's name, "Phê duyệt & xác nhận lịch" has no confirmation dialog, and some table cells break mid-word at 375 px.
- A malformed JSON body answers "Invalid JSON." in English.
- R1–R4 in "Rules and checks" name their tests but do not list http request pairs.

The items below are the working handoff notes kept from integration; some describe the state before `pa4/thanh` was merged.

## Open handoff items

- **Foundation replay.** From the application root, run `npm --prefix server ci --ignore-scripts`, `npm --prefix client ci` and `npm run build`. Set `DATABASE_URL` to a disposable PostgreSQL 17 database. With Playwright and Chromium installed as in the workflow, run `node --test checks/express-foundation.mjs`. This test owns its schema, Express process and preview. It changes a draft, publishes it, saves the interview duration, rotates the signing key and signs in again on the original page. For the earlier C2 regression, use `node checks/session-expiry.mjs http://127.0.0.1:4173` with a running preview and seeded Express on port 3001. [Workflow and browser dependencies](../.github/workflows/clubflow.yml) · [C2 hosted replay](https://github.com/TVinhQuang/ClubFlow/actions/runs/47539701310/job/145734957097)
- **Thành (done on `pa4/thanh`, awaiting review).** CSV export, outcome, publication and notification routes with their R2–R4, R8, S1 (CSV), S4 and S5 tests; format and lint commands in CI and HARNESS. For Quang's review: the `notifications` table in `schema.sql`, its place in the seed's `TRUNCATE`, and `one()` exported from `applications.mjs`.
- **Thành → Cường.** Shortlisted IDs after the 04 examples: A01, A02, A03, A04 (A10 is rejected in 04). Outcomes read the assessment from `interviews.assessment` by `application_id`; publication needs a non-null assessment.
- **Team decision: contract replay.** The course reseeds before each contract file. Files 07, 08 and 09 still follow the previous file on the same server, and the PA3 foundation test replays all files in one run on the mock. Choosing one mode for both needs Quang (CI owner) and Cường (07).
- **C8–C10 contract replay.** Since `6771438`, 06-schedule.md and 07-interviews.md each create their own state through the API and replay alone on a fresh seed: 12/12 and 20/20 with `--strict-values`. `server/test/schedule-contract.test.mjs` checks this on every run.
- **Thành, found by our replay of each file alone on 7 December (not fixed by us):** `GET /api/applications/export` and `GET /api/notifications` are missing on Express on `origin/main` and on `pa4/cuong-schedule`. Both routes exist on `origin/pa4/thanh` (`server/src/applications.mjs`, `server/src/outcomes.mjs`), which is not merged yet. In our local merge of the two branches, both answered 200. There, 08-outcomes.md passed 1/5 and 09-notifications.md 0/2 alone on a fresh seed, because neither file creates its own state yet. The QA session reported the same as QA-01.
- **Found in Cường's manual browser test on 7 December (not fixed by us; owner in brackets):**
  - [Thành] The applicant notification panel shows "Endpoint not found." because `GET /api/notifications` answers 404 on a build without `pa4/thanh`.
  - [Thành] The applicant's application detail page does not show the interviewer name, although the API sends `interview.interviewerName`.
  - [Thành] The Executive UI does not show an assessment's rating, recommendation or interviewer. The applications drawer shows none of them, `/executive/results` shows the summary only, and a 1000-character summary stretches the results table row (it needs truncation).
  - [Quang] A malformed JSON body answers "Invalid JSON." in English, while every other message is in Vietnamese.
  - [Cường, UX, not fixed for PA4] "Phê duyệt & xác nhận lịch" has no confirmation dialog, although "Tạo lại lịch nháp" has one. In the stale state, a row whose room was removed still shows "Đề xuất".
- **Clock handoff.** Quang reviewed and pushed `cde3f69`. PostgreSQL 17 passed the six clock integration cases, including restart, reseed and the intake and assessment time boundaries. Thành can use the clock for C5–C7. Cường can use it in the C9 confirmation and C10 assessment-write transactions and test those writes when the routes are ready. [PostgreSQL evidence](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238/job/145729220224)
- **Whole team:** complete C1–C11 browser acceptance on Express, replay each remaining contract file with its documented prerequisites, and collect the final gates, tag and scores.
