# ClubFlow PA4 self-assessment

## Team

- 24127336 — Nguyễn Thái Cường
- 24127523 — Trần Vinh Quang
- 24127540 — Lê Tấn Thành

Working copy. Enter a score and its evidence after verifying each criterion on the Express server.

| Criterion | Maximum | Claimed | Evidence |
| --- | ---: | ---: | --- |
| 1. Contract served | 15 | — | All 13 examples in files 00–03 passed with strict values on independently seeded Express/PG17 instances. The remaining files belong to the applications, interview and outcome modules. [PostgreSQL run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47539701310/job/145734957097) |
| 2. Rules R1–R8 | 15 | — | R1 tests cover draft isolation, validation, atomic publication and the confirmation lock. For R2, PostgreSQL tests cover the intake deadline at 22:00 and 22:01. Other R2 boundaries and the remaining rules need verification. [R1 run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856/job/145662368390) · [R2 deadline](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238/job/145729220224) |
| 3. Whole flow on the real API | 10 | — | Chromium completed C1–C4 through the built client on Express. The public campaign and 30-minute duration survived a server restart. A real 401 after key rotation displayed the expiry notice and re-login returned to setup. C5–C11 await team integration. [Browser run, steps 7–8](https://github.com/TVinhQuang/ClubFlow/actions/runs/47540522034/job/145737526201) |
| 4. Structure, database and seed | 5 | — | PostgreSQL 17 seed restores nine records, eighteen valid applicant/position relationships and the allocator after submissions. See [CI](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513730617/job/145654542767). |
| 5. Sign-in, JWT and roles | 10 | — | Five seeded accounts sign in with their assigned roles. The HTTP seed test verifies the issued HS256 sessions and expiry. The browser exercises a wrong password, restricted routes and signing in after key rotation. Passwords are stored as salted scrypt hashes. [Reproduction and accounts](../../src/BACKEND.md) · [Browser evidence](https://github.com/TVinhQuang/ClubFlow/actions/runs/47540522034/job/145737526201) |
| 6. Security checks S1–S5 | 15 | — | S1 list/sign-in, S2 missing-key startup and S3 same-origin checks passed on CI. The history review identified one runtime-generated key expression. S4 tests cover note and CV visibility on the implemented routes. CSV, scheduling, outcomes and full S5 acceptance await integration. [S1–S3 evidence](../../src/BACKEND.md#reproduce-s1s3) · [Server run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47539701310/job/145734957097) |
| 7. Tests | 10 | — | R1 HTTP tests landed in `fb3f840` before implementation in `228c427`. The suite caught an actual 404 instead of the required 400. [Red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516171890) and [green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856). |
| 8. Brief and rules file | 5 | — | The brief attributes the seed and clock decisions to Quang. The shared rules specify contract review, test-first commits and per-PA evidence. [PA4 brief](brief.md) · [Rules](../../AGENTS.md) |
| 9. AI log | 10 | — | Foundation entries record the requested change, decisions retained or revised and the member's actual involvement. [PA4 log](AI-LOG.md) |
| 10. Commit history | 5 | — | R1, C4, the clock and the session lifetime have separate test and implementation commits. [Harness history](../PA5/HARNESS.md) |

Total and unfinished work are pending the team's final review.

At the foundation audit the new HTTP regression checked the full 401 error shape across 14 implemented protected routes and a distinct 403 for a valid session with the wrong role. S1 evidence covers both login fields and six list parameters with literal text and validation. The HTTP suite covers an explicit unsecured JWT with empty claims and a separate missing-signature case with login claims. The exact rubric SQL payloads remain unverified. No additional points were claimed. [Coverage and replay](../../src/BACKEND.md#reproduce-s1s3) · [PostgreSQL run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47544606085/job/145750292738)

Quang committed the clock contract in `114e8a3`, then the tests in `703909b`. The PostgreSQL 17 job caught HTTP 404 where 401 was required. The same tests passed with the implementation in `cde3f69`, including all six database cases. C9 confirmation and C10 assessment submission still require end-to-end verification. [Red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47536011339/job/145723481574) · [Green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238/job/145729220224)

On 6 December, `2dc7898` passed two additional S1 regressions on PostgreSQL 17. One demonstrates exact account selection and Student B's A09 access. The other distinguishes literal percent and underscore matches across similar application profiles. The exact rubric inputs still lack HTTP evidence. Thành owns the Express CSV check. [First hosted result](https://github.com/TVinhQuang/ClubFlow/actions/runs/47546426451/job/145755954473)
