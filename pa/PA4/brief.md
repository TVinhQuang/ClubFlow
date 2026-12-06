# ClubFlow PA4 assistant brief

## 2026-12-05 — Quang's kickoff

English translation of the request Quang sent after reviewing the team split:

> Okay, let's start our part now. What should we do first?

The preceding team split assigns Quang the Express foundation, campaign and interview setup (C1–C4), R1 and S1–S3. For PA5, Quang owns GitHub Actions and the rules timeline.

English translation of Quang's next instruction:

> I agree with the proposed direction. I think we also need to work on PA5 in parallel with PA4 to meet the assignment's intent.

## 2026-12-05 — Seed decision by Trần Vinh Quang

English translation of Quang's instruction to Codex:

> I approve the following seed. Preserve PA3 applications A01–A08. Add the studentB Applicant and a separate A09 application. Set A09 to rejected to preserve the current scheduling scenario. The first new application after seeding must receive A10 automatically, without hardcoding. Add a private screening note on A01 and record its exact text in BACKEND.md for S4. Only the Executive may read the note. Applicant and Interviewer responses must never contain the internalNote field. Every seeded application must have valid applicant and position relationships in PostgreSQL. Update affected API contracts, examples, statistics and Changes sections before implementing. Running npm run seed repeatedly must restore the same starting state. Record this as a team member's decision in the brief and AI log. Continue PA4 test-first and keep evidence for PA5.

## 2026-12-05 — Next step after the seed

Quang asked, “Okay, what should I do next?” (English translation). Codex proposed campaign publication rule R1 from the C1–C4 assignment and used the existing campaign API contract for the acceptance tests. Quang chose “Push to pa4/backend” so the team could collect CI evidence.

## 2026-12-05 — Share the dossiers and continue to C4

Quang wrote, “Okay, push the PA4 and PA5 files as well so the team has everything, then continue” (English translation). This followed the proposed C4 test in which an Executive submits a duration of 25 minutes, receives HTTP 400 and reads the previous setting of 20 minutes. The existing interview-setup contract supplies the allowed durations, catalogs, role checks and confirmation lock. [Original wording of the two push decisions](https://github.com/TVinhQuang/ClubFlow/blob/418cf2a/pa/PA4/brief.md)

## 2026-12-05 — Merge team rules and prepare the next handoff

Quang supplied an additional AGENTS.md and asked Codex to merge its PA4/PA5 guidance into the repository rules and continue the unfinished work so the other members could proceed. Quang also asked whether local PostgreSQL setup was necessary. Codex recommended the existing PostgreSQL 17 CI service and prepared the foundation tests for team review.

## 2026-12-05 — Repair C2 after review

Quang confirmed that he had reviewed and committed the C2 test separately. He asked Codex to fix frontend handling of HTTP 401, keep the test unchanged, rerun it and record red and green evidence for both PAs.

Quang then confirmed that he had reviewed, approved and committed the implementation. He asked Codex to check the commit and continue the handoff.

## 2026-12-05 — Shared demo clock for Express

The PA3 clock page limited the route to the mock, while the application and interview examples use it to cross real business deadlines. Codex asked which behavior Thành and Cường should implement against. Trần Vinh Quang chose the following as a team decision (English translation):

> Use the same route on Express. Only the Executive may advance time. Seeding resets the clock to APP_TODAY. Restarting keeps the time that was selected.

The route is `PATCH /api/demo/clock`. The approved examples and lifecycle are in the [API contract](../../src/docs/api/00-demo-clock.md).

Quang then confirmed that he had reviewed and committed the contract and asked Codex to verify it and continue. His commit `114e8a3` contains the five API documents. The next deliverable for his review is the Express HTTP test diff.

Quang subsequently confirmed his review, commit and push of the clock tests and asked Codex to continue. The test commit is `703909b`. Its PostgreSQL CI job failed before implementation. [Test run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47536011339)

After reviewing the backend repair, Quang confirmed that he had pushed it and asked Codex to verify the result and continue the handoff. Both GitHub jobs completed successfully on `cde3f69`. [Implementation run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238)

## 2026-12-05 — Foundation handoff for one member review

Quang confirmed the push and asked Codex to finish the remaining work in one batch so he could review it together. He authorized small intermediate commits. When asked to define the scope, he chose “Finish Quang's part and hand it over to Thành and Cường” (English translation). The resulting handoff covers C1–C4, the shared seed and clock, R1, S1–S3 on the available routes and the CI evidence. Each recipient's first task and the data exchanged between modules are in the [PA4 team handoff](README.md).

## 2026-12-05 — Final foundation audit

Quang requested a rules-only commit delegating small commits on the assigned branch, a real HTTP review of S1 and JWT, reruns on PostgreSQL 17 and a reconciliation of the PA4/PA5 evidence with Git and CI. He explicitly authorized pushes to `pa4/backend`. He reserved business decisions, API contract and schema changes, cross-owner changes and irreversible actions for human review. He asked for green-first regressions to be recorded as such and for the submitted PA2/PA3 logs to be preserved. He made attribution of any independent ChatGPT review conditional on corroborating evidence.

## 2026-12-06 — Team rules, documentation language and S1

Quang asked for the root working agreement to apply to all three members, for regression coverage of the PA4 S1 inputs on implemented endpoints and for Thành to own CSV export verification. He requested a review and a push to the team branch, with the first observed test result recorded honestly. He clarified the translation scope in a follow-up: “English for the documentation only. There is no need to translate the interface” (English translation). [Team rules](../../AGENTS.md) · [S1 coverage and remaining checks](../../src/BACKEND.md#reproduce-s1s3)

## 2026-12-06 — Thành's applications, outcomes and notifications

Lê Tấn Thành asked Claude (Claude app, repository folder connected), after pulling Quang's foundation: “giúp tôi làm PA4, PA5 theo phân công trong README” (“help me do PA4 and PA5 according to the assignment in the README”). Earlier the same day he chose to commit under his own name and set aside an earlier full-server draft so that each owner builds their own module. The work follows the README roster and the [team working agreement](../../AGENTS.md): C5–C7 and C11, R2–R4, S4–S5, outcome publication under R8 and S1 for CSV export on branch `pa4/thanh`; format and lint checks, log reconciliation and human gates for PA5. Contract and schema changes are recorded for review by the affected owners before merging.
