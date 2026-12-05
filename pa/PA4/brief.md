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

Quang asked, “oke giờ tui cần làm gì tiếp đây” (“Okay, what should I do next?”). Codex proposed the campaign publication rule R1 from the C1–C4 assignment and used the existing campaign API contract for the acceptance tests. When asked whether to keep the commits locally or push them to the team branch for CI evidence, Quang selected “Đẩy lên pa4/backend”.

## 2026-12-05 — Share the dossiers and continue to C4

Quang wrote, “oke push luôn của pa4 5 đi cho đầy đủ rồi ta làm tiếp” (“Okay, push the PA4 and PA5 files as well so the team has everything, then continue”). This followed the proposed C4 test: an Executive submits a duration of 25 minutes, receives HTTP 400, and reads the previous setting of 20 minutes. The existing interview-setup contract supplies the allowed durations, catalogs, role checks and confirmation lock.
