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
| APP_TODAY | Demo time in Vietnam, initially `2026-11-30T12:00`. |
| UPLOAD_DIR | Private storage for submitted CVs, outside the source tree. Seeded records use the bundled sample PDF. |

Run `npm run seed`, then `npm start`. In a second terminal run `npm test` from `server/` with a connection that can create a temporary test schema. Tests start their own HTTP server and isolate their data from the seeded application. Re-running the seed restores the demo records and removes uploaded PDFs previously recorded by those applications.

## Data model for this milestone

The schema lives in `server/src/schema.sql`. All nine applications reference an applicant and a position in the same campaign. The six PA3 fixture applicants behind A03–A08 have applicant records without login passwords. The five demo accounts sign in with the credentials below. A campaign owns the numeric application counter. Submission locks the campaign row and commits the increment and insert together, so duplicate or rolled-back writes do not consume the next number. Only the Executive projection selects the screening note.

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
