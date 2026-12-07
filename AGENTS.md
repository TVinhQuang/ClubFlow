# ClubFlow team working agreement

These rules apply to all three contributors and to agents working on their behalf. Trần Vinh Quang owns the Express foundation, campaigns and interview setup. Lê Tấn Thành owns applications, CVs, outcomes and CSV export verification. Nguyễn Thái Cường owns scheduling and assessments. The [team roster](README.md) gives the full PA4 and PA5 assignments.

## Never

- Never commit `.env`, a real `JWT_SECRET` or a database URL with a password; `server/.env.example` lists the variables without values.
- Never edit, delete, `.skip` or loosen a test, a lint rule or a CI step to make a gate pass; fix the code, or record the reason in HARNESS.md and the commit message.
- Never change the database schema outside `server/src/schema.sql` and `npm run migrate`, and never reset or reseed a shared or demo database; use a disposable one.
- Never put a real student's CV, name or personal data in a prompt, a test, the seed or the mock data.
- Never confirm a real schedule, publish a real outcome, push to `main` or create the `final` tag on a member's behalf.

## Documents and language

- Keep application code in `src/` on the development branch. Update `AI-LOG.md` and `SELF_ASSESSMENT_REPORT.md` in the active milestone directory, such as `pa/PA4/`. Collect PA5 evidence as each PA4 change lands.
- Write team guidance, handoffs and marking documents in English. Keep the responsive React/Vite interface in Vietnamese. Preserve images, proper names, verbatim evidence and literal request or response values used by the contract checker. Preserve previously submitted AI logs when assembling the cumulative record.
- Consult the PA4 and PA5 rubrics, the latest ClubFlow final project brief, the contract-check guide and the log and assessment templates. Read `pa/PA3/AGENTS.md` for UI conventions, `pa/PA4/README.md` for handoffs and `src/docs/api/` for contracts. Ask the affected owners when sources conflict or a requirement is missing. Record each product-owner decision used, its source link and its effect in `BACKEND.md`. The brief assigns answers received after 4 December 2026 to the next milestone unless the instructor decides otherwise.
- Cover C1–C11 for one club, one active campaign and one interview day. Use relative `/api` paths, shared validation and role checks.

## Decisions and version control

1. The member responsible for a feature reviews significant business decisions within that feature. Confirm contract, schema, scope and cross-module changes with the affected owners before implementation. Record who decided and who carried out the change. Once an API change is approved, update the examples, affected demo-account table and `## Changes`. Commit the contract first.
2. Members may delegate routine work and small commits on an assigned branch. Push only to a branch for which a member has granted permission. Members retain control of pushes to `main`, submission tags, shared database resets or migrations, real CV uploads, actual schedule confirmations and publication of real outcomes. Record the scope of delegation in the AI log.
3. For each requirement, review test, contract and seed changes and open relevant untracked files before member review. From the development root, run `git status --short` and `git diff HEAD -- src/server/test src/docs/api src/server/src/seed.mjs src/mock/data src/shared/demo-seed.mjs`. Resolve discrepancies against the approved requirements.

## Backend, data and access

- Use Node 22, Express, PostgreSQL 17 through `pg`, `crypto.scrypt`, HS256 JWTs and Multer. Separate routes, middleware, database access and configuration. Read environment variables in one module. Commit the lockfile and `server/src/schema.sql`. Document schema migrations in `BACKEND.md` and use `npm run migrate` for an existing database. Support installation with `npm ci --ignore-scripts` and offline server and test operation.
- List the variables the server reads in `server/.env.example`, including `PORT`, `DATABASE_URL`, `JWT_SECRET`, `UPLOAD_DIR` and `APP_TODAY`, the demo clock's starting minute. Include `CORS_ORIGIN` if configurable CORS is implemented. Connect to PostgreSQL only through `DATABASE_URL`. Use placeholder secrets and a local or disposable service database. Keep credentials, database contents and `.env` out of Git.
- Repeated seeding restores the same five demo accounts (`exec`, `studentA`, `studentB`, `int-content`, `int-comms`). Preserve A01–A08, Student B's rejected A09, valid applicant and position keys, the exact A01 note in `BACKEND.md` and the contracted demo timeline. Allocate A10 automatically on the next successful submission.
- Enforce R1–R8 and S1–S5 on the server. Validate bodies, paths and queries through the shared validation: guard every path id with the shared identifier pattern and refuse a NUL in any string field with 400; a probed 500 is a defect. Allow only supported fields, sorts and filters, and parameterize SQL values. Return the contracted error shape and omit stack traces. Use a same-origin proxy by default. If CORS is needed, allow only the configured origin. Hash passwords, refuse startup without `JWT_SECRET`, verify the signature and algorithm and enforce an expiry within 24 hours. Read the role from the verified token and authorize each resource.
- Only Executives may receive screening notes. Accept PDF CVs up to 5 MB with the `%PDF-` signature. Generate storage names under `UPLOAD_DIR` outside `server/src/`, remove rejected files and check permission before download. Use fictional data in tests, seeds and prompts. Keep secrets, personal data and real CVs out of them.
- Use application IDs throughout scheduling, assessments and outcomes. Check availability, conflicts and the confirmation lock in transactions. Enforce role restrictions when recording assessments and publishing results. The UI displays the server's reason for a refusal and redirects expired sessions to sign-in with a visible notice.

## Tests and evidence

- Write real HTTP tests in `server/test/` against a dedicated PostgreSQL database. Start English rule-test names with their R/S identifier. Pair a refusal with a successful request when a missing endpoint could also satisfy the negative case. For a defect, observe the failed assertion and commit its test before the fix. Record a regression that passes on its first run as green from the start. Preserve assertions and seed data. Do not skip, focus or mark tests as pending to obtain a pass.
- Before implementing a route, give every refusal in its contract and in the rubric's S4 matrix a test with the exact status and code; a contract reading or a manual probe is not enough.
- To test a foreign key, change one column of one application at a time and assert PostgreSQL code `23503`. A bulk update can also violate the unique applicant–position pair.
- Write invisible characters (byte-order marks, zero-width spaces) as escapes such as `\uFEFF`. Run `npm run lint` and `npm run format:check` from `src/` before each commit; CI runs both before the tests.
- Run `npm test` from `src/` for the mock and PA3 contracts. Run `npm test` from `src/server/` with a disposable `DATABASE_URL` for Express. CI runs both gates with PostgreSQL 17 and two seed runs on each push. When adding format, lint or Express gates, update the workflow and the command table in `pa/PA5/HARNESS.md` in the same commit.
- Record real requests and decisions while working. Each dated AI log entry has Tool, Asked for, Kept, Changed, Rejected and By hand fields. When a check catches a defect, record its name, failing commit or CI link, repair commit and resulting team rule in HARNESS. Capture observed failures and passes. For PA5, document at least three evidenced incidents across at least two milestones, including an automated catch. Trace at least two rules to incidents or log entries.

- In the submission layout (the `submit/*` branches and the `final` tag) the application is at the repository root. There the four gates are `npm run format:check`, `npm run lint`, `npm test` and `npm --prefix server test`, run from the root, as in HARNESS.md section 3.

## Acceptance and packaging

- From the application root install with `npm --prefix server ci --ignore-scripts` and `npm --prefix client ci`. Run `npm --prefix server test` against an empty test database within five minutes. On a separate demo database, run `npm --prefix server run seed` twice, run `npm --prefix server start` (ready within 30 seconds) and build with `npm run build`.
- Replay each contract file independently. Stop the test server, reseed, restart and run `node checks/contract-check.mjs --base http://localhost:3001 --only <file.md>`. Any extra data must be creatable through the documented API. Run C1–C11 through the frontend against Express and verify persistence after restarting without reseeding. Each contract file starts with its own set-up from a fresh seed and must pass alone with `--strict-values`; `schedule-contract.test.mjs` automates this for 06 and 07.
- In `BACKEND.md`, map each R1–R8 and S1–S5 rule to its implementation, test and replay request or command. Keep the actual requests in the brief. Score only verified work.
- Prepare PA4 and PA5 from the same verified build. Place each rubric's submission files at the repository root alongside a fresh `client/dist/` and the hidden `.git/` directory. Exclude `node_modules/`, `.env` and uploaded CVs. A team member creates the PA5 `final` tag. From a clean checkout collect `checks/gates-final.txt` and a genuine CI screenshot at `checks/ci-runs.png`.
