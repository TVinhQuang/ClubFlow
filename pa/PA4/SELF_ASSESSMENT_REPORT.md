# ClubFlow PA4 self-assessment

## Team

- 24127336 — Nguyễn Thái Cường
- 24127523 — Trần Vinh Quang
- 24127540 — Lê Tấn Thành

Working copy. Enter a score and its evidence after verifying each criterion on the Express server.

| Criterion | Maximum | Claimed | Evidence |
| --- | ---: | ---: | --- |
| 1. Contract served | 15 | — | The C4 HTTP tests exercise both interview-setup routes on Express, including the catalog response and persisted replacement settings. Full contract replay across all modules is pending. [PostgreSQL run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517781959/job/145667074929). |
| 2. Rules R1–R8 | 15 | — | R1 tests cover draft isolation, validation, atomic publication and the confirmation lock. For R2, PostgreSQL tests cover the intake deadline at 22:00 and 22:01. Other R2 boundaries and the remaining rules need verification. [R1 run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856/job/145662368390) · [R2 deadline](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238/job/145729220224) |
| 3. Whole flow on the real API | 10 | — | C2 failed locally on `15a228a` and passed locally on the built client for `5a351ff` with a controlled 401. The new browser step on seeded Express and full C1–C11 acceptance await verification. [C2 evidence](../PA5/HARNESS.md#c2-session-expiry). |
| 4. Structure, database and seed | 5 | — | PostgreSQL 17 seed restores nine records, eighteen valid applicant/position relationships and the allocator after submissions. See [CI](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513730617/job/145654542767). |
| 5. Sign-in, JWT and roles | 10 | — | — |
| 6. Security checks S1–S5 | 15 | — | S2 startup behavior passed locally. History review found no candidates in 75 commits for the documented patterns. S1/S3 seeded HTTP tests await CI. Existing S4 tests cover note and CV visibility on the implemented endpoints. CSV, scheduling, outcomes and S5 await further verification. |
| 7. Tests | 10 | — | R1 HTTP tests landed in `fb3f840` before implementation in `228c427`. The suite caught an actual 404 instead of the required 400. [Red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516171890) and [green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856). |
| 8. Brief and rules file | 5 | — | — |
| 9. AI log | 10 | — | — |
| 10. Commit history | 5 | — | — |

Total and unfinished work are pending the team's final review.

Quang committed the clock contract in `114e8a3`, then the tests in `703909b`. The PostgreSQL 17 job caught HTTP 404 where 401 was required. The same tests passed with the implementation in `cde3f69`, including all six database cases. C9 confirmation and C10 assessment submission still require end-to-end verification. [Red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47536011339/job/145723481574) · [Green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238/job/145729220224)
