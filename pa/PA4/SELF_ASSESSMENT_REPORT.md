# ClubFlow PA4 self-assessment

## Team

- 24127336 — Nguyễn Thái Cường
- 24127523 — Trần Vinh Quang
- 24127540 — Lê Tấn Thành

Working copy. Enter a score and its evidence after verifying each criterion on the Express server.

| Criterion | Maximum | Claimed | Evidence |
| --- | ---: | ---: | --- |
| 1. Contract served | 15 | — | The C4 HTTP tests exercise both interview-setup routes on Express, including the catalog response and persisted replacement settings. Full contract replay across all modules is pending. [PostgreSQL run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517781959/job/145667074929). |
| 2. Rules R1–R8 | 15 | — | R1 Express tests verify draft isolation, field errors, atomic publication and the confirmation lock on PostgreSQL 17. Evidence for the remaining rules is pending. [R1 run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856/job/145662368390). |
| 3. Whole flow on the real API | 10 | — | — |
| 4. Structure, database and seed | 5 | — | PostgreSQL 17 seed restores nine records, eighteen valid applicant/position relationships and the allocator after submissions. See [CI](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513730617/job/145654542767). |
| 5. Sign-in, JWT and roles | 10 | — | — |
| 6. Security checks S1–S5 | 15 | — | Seed-milestone S4 test covers Executive, Applicant and Interviewer note visibility, including after confirmation and assessment, plus CV ownership. Other resources and security checks await integration. |
| 7. Tests | 10 | — | R1 HTTP tests landed in `fb3f840` before implementation in `228c427`. The suite caught an actual 404 instead of the required 400. [Red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516171890) and [green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856). |
| 8. Brief and rules file | 5 | — | — |
| 9. AI log | 10 | — | — |
| 10. Commit history | 5 | — | — |

Total and unfinished work are pending the team's final review.
