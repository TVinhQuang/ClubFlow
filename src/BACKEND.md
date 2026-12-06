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

## Demo clock on Express

For an existing database, run `npm run migrate` in `server/`. The migration initializes a missing clock from `APP_TODAY` and preserves an existing selection. A seed resets the clock alongside the nine applications in the same transaction. Both commands default to `2026-11-30T12:00` when the variable is omitted. Express reads the minute from PostgreSQL on each business operation.

Sign in as Executive and send `PATCH /api/demo/clock` with `{"now":"2026-11-30T22:01"}`. A conditional PostgreSQL update compares and writes the minute together, so concurrent requests cannot move it backwards. Application submission reads and locks the clock while it checks the deadline and records the submission. The interview detail query compares the scheduled end with the same clock. Cường can use `SELECT minute FROM demo_clock WHERE singleton FOR SHARE` inside the C9 confirmation and C10 assessment transactions. JWT expiration uses wall time.

From `server/`, run `node --env-file-if-exists=.env --test test/demo-clock-access.test.mjs test/demo-clock.test.mjs` with a disposable PostgreSQL 17 database. For an independent replay, stop the demo server, seed, restart and run `node checks/contract-check.mjs --base http://localhost:3001 --only 00-demo-clock.md --strict-values` from the application root. [Clock examples](docs/api/00-demo-clock.md) · [Test evidence](../pa/PA5/HARNESS.md#express-clock-before-implementation)

## Campaign publication (R1)

For an existing database, run `npm run migrate` from `src/server/` before starting the updated server. This copies the previous public campaign to its initial draft and preserves applications and CVs. A new demo database gets both snapshots through the usual `npm run seed`.

Sign in as `exec`, read `GET /api/campaigns/current/draft`, and use its `campaign` object for both writes. Save an empty campaign name with `PUT /api/campaigns/current/draft` and read the public campaign at `GET /api/campaigns/current`. Only the editor should show the empty name. Publishing that draft with `POST /api/campaigns/current/publish` should return HTTP 400 with an error under `error.fields.name`. Restore a complete name and publish again. The public and editor reads should then show the same campaign. See the [campaign contract and complete examples](docs/api/02-campaigns.md).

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
| R5 | C8 generation route pending | Cường owns assignment feasibility and the Unassigned reason for each application in the [schedule contract](docs/api/06-schedule.md). |
| R6 | C8 edit route pending | Cường owns rechecking an edited draft and naming both applications involved in a conflict. |
| R7 | Campaign/setup writes in `server/src/campaigns.mjs`, screening in `server/src/applications.mjs` | Existing tests lock writes using a confirmed fixture. Cường owns the C9 HTTP confirmation, then all owners replay their writes. |
| R8 | Outcomes and publication in `server/src/outcomes.mjs`; assessment writes pending | Thành: `R8 an outcome needs a Shortlisted application with an assessment and a pass or fail value`, `R8 publishing shows the result to the applicant with one notification; repeating it adds nothing and locks the outcome`, `R8 publication checks its body and role, …`, `C11 notifications are read and marked only by their owner and survive a restart without seeding` (`server/test/outcomes.test.mjs`, confirmed and assessed state written to the test schema until C8–C10 merge). Cường owns assigned assessments. |
| S1 | `server/src/auth.mjs`, `server/src/applications.mjs` (`listQuery`, `filteredRows`, CSV export) | The four S1 HTTP regressions cover typed inputs, filter allowlists, exact account selection and literal list matches. Run them with the [security test command](#reproduce-s1s3). CSV export (Thành): `S1 CSV export keeps the filtered list order across pages, refuses unsupported values and treats input as data` and `S1 CSV export neutralizes cells that a spreadsheet would run as formulas`. |
| S2 | `server/src/auth.mjs`, `server/.env.example` | `S2 the server answers HTTP with a configured key and refuses startup without JWT_SECRET`, plus the history search below. |
| S3 | `server/src/start.mjs`, `client/vite.config.js` | `S3 public and authenticated responses expose no cross-origin access to an unapproved site`. Browser clients use the same-origin proxy. |
| S4 | `server/src/applications.mjs`, `server/src/interviews.mjs`, `server/src/outcomes.mjs` | `S4 Executive sees the exact note; other roles cannot obtain its key or contents` (Quang). Thành: `S4 studentB cannot read A01, open its CV, list or export applications, or screen; nothing changes`, `S4 without a token a CV is 401; studentA cannot screen; the A01 note is in no answer to Student A`, `S4 after publication the A01 note and the assessment appear in no answer to Student A`. Interviewer access after confirmation remains with Cường. |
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

## Open handoff items

- **Foundation replay.** From the application root, run `npm --prefix server ci --ignore-scripts`, `npm --prefix client ci` and `npm run build`. Set `DATABASE_URL` to a disposable PostgreSQL 17 database. With Playwright and Chromium installed as in the workflow, run `node --test checks/express-foundation.mjs`. This test owns its schema, Express process and preview. It changes a draft, publishes it, saves the interview duration, rotates the signing key and signs in again on the original page. For the earlier C2 regression, use `node checks/session-expiry.mjs http://127.0.0.1:4173` with a running preview and seeded Express on port 3001. [Workflow and browser dependencies](../.github/workflows/clubflow.yml) · [C2 hosted replay](https://github.com/TVinhQuang/ClubFlow/actions/runs/47539701310/job/145734957097)
- **Thành (done on `pa4/thanh`, awaiting review).** CSV export, outcome, publication and notification routes with their R2–R4, R8, S1 (CSV), S4 and S5 tests; format and lint commands in CI and HARNESS. For Quang's review: the `notifications` table in `schema.sql`, its place in the seed's `TRUNCATE`, and `one()` exported from `applications.mjs`.
- **Thành → Cường.** Shortlisted IDs after the 04 examples: A01, A02, A03, A04 (A10 is rejected in 04). Outcomes read the assessment from `interviews.assessment` by `application_id`; publication needs a non-null assessment.
- **Team decision: contract replay.** The course reseeds before each contract file. Files 07, 08 and 09 still follow the previous file on the same server, and the PA3 foundation test replays all files in one run on the mock. Choosing one mode for both needs Quang (CI owner) and Cường (07).
- **Cường:** integrate real generation, editing, confirmation and assessment with the persisted C4 settings. Replace fixture-only handoff evidence with the C4-to-C8/C9 flow through HTTP. Coordinate the published application deadline and demo clock with Thành.
- **Clock handoff.** Quang reviewed and pushed `cde3f69`. PostgreSQL 17 passed the six clock integration cases, including restart, reseed and the intake and assessment time boundaries. Thành can use the clock for C5–C7. Cường can use it in the C9 confirmation and C10 assessment-write transactions and test those writes when the routes are ready. [PostgreSQL evidence](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238/job/145729220224)
- **Whole team:** complete C1–C11 browser acceptance on Express, replay each remaining contract file with its documented prerequisites, and collect the final gates, tag and scores.
