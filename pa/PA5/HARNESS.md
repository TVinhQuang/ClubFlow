# ClubFlow harness

Working record for PA5. The first CI runs below belong to PA4 development.

## 1. Team

| Member | Student ID | Responsibility during PA4 and PA5 |
| --- | --- | --- |
| Trần Vinh Quang | 24127523 | Express foundation, campaigns, CI and the rules timeline |
| Lê Tấn Thành | 24127540 | Applications and outcomes, formatting, lint and AI log reconciliation |
| Nguyễn Thái Cường | 24127336 | Scheduling and assessments, test commands and incident review |

## 2. The gates

| Check | Tool and command | Where it runs | History | Failure evidence |
| --- | --- | --- | --- | --- |
| Recruitment flow on the PA3 mock, including API response examples | Node test runner, `npm test` from the application folder | Locally and on each push to a branch containing the workflow | Foundation tests introduced in `834394f`. GitHub Actions enabled in `933efb4`. | The PA3 log records local regression failures before `89454e6`. See section 5. |
| Approved seed, repeatable reset, applicant/position FKs, allocation under concurrent submissions and note visibility across roles | `npm ci --ignore-scripts`, then `npm test` in `server/` with PostgreSQL 17 | GitHub Actions and any development checkout with a test database | Gate and HTTP tests added in `602d194`, before implementation in `0e7eb60`. | [First red run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47512661074). |
| R1 draft isolation, atomic publication and Executive-only editing | Same Express/PostgreSQL test command | GitHub Actions on `pa4/backend` | Test `fb3f840`, implementation `228c427`. | [Express red, mock green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516171890) and [both jobs green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856). |
| C4 validation, settings persistence, role checks, confirmation lock and stale draft flag | `npm test` from `src/server/` with PostgreSQL 17 | Same two-job workflow | Four HTTP tests in `ceae6be`, implementation in `4029621`. Run the focused file with `node --env-file-if-exists=.env --test test/interview-setup.test.mjs` from the same directory. | [Express red, duration 25 returned 404](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517510274/job/145666232573) and [Express green with the same tests](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517781959/job/145667074929). |

The first two hosted runs on `pa4/backend` both passed. [Workflow introduction, 933efb4](https://github.com/TVinhQuang/ClubFlow/actions/runs/47510596609) · [Team rules update, b17d7fb](https://github.com/TVinhQuang/ClubFlow/actions/runs/47510653388). Both are PA4 runs. Thành owns the upcoming formatter and lint checks.

## 3. How to run the current checks

Use Node 22.12 or later in the 22.x line. From a fresh checkout of the development branch:

```sh
cd src
npm test
```

The suite uses Node's built-in test runner and starts its own mock servers. It requires no application install, database or environment file. On the submission branches the package is at the repository root, so run `npm test` there. On 5 December the local run passed all 22 tests, including 52 HTTP examples covering the 26 endpoints in the contract. [Repository Actions page](https://github.com/TVinhQuang/ClubFlow/actions)

For the Express gate, use the PostgreSQL setup and environment settings in [BACKEND.md](../../src/BACKEND.md). From `src/server/`, run `npm ci --ignore-scripts` then `npm test`. The suite creates a unique schema and runs the seed on each test. The CI uses a fresh PostgreSQL 17 service.

Both jobs passed after the test correction in [run 47513730617](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513730617). The contract job covered 55 examples, and the Express job exercised the seed, role-specific responses, real submissions and repeat reseeding on PostgreSQL 17.

Commit `fa4648f` also invokes the documented `npm run seed` twice on the service database before running the isolated HTTP tests. Both jobs passed in [run 47513920260](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513920260).

## 4. Rules file timeline

| Date | Commit | Rule and reason |
| --- | --- | --- |
| 8 Nov 2026 | `074f44f` | Established feature ownership and the approved interface layout for the team. |
| 28 Nov 2026 | `107f41e` | Added the team's API-example testing and feature layout conventions for the React implementation. |
| 30 Nov 2026 | `baf696c` | Put project scratch files inside ClubFlow so members can identify and clean their own work. |
| 5 Dec 2026 | `b17d7fb` | Quang asked to collect PA5 evidence during PA4. The active rules file now pairs contract changes, red tests and code commits with log entries and CI evidence. |
| 5 Dec 2026 | `1f96ab4` | Run the server gate against PostgreSQL and isolate one foreign key per failing write. The bulk-write incident in section 5 triggered this rule. |

## 5. Self-review

**PA4 R1 test-first evidence.** The test `R1 invalid publication reports field errors and preserves both draft and public campaign` observed 404 for publishing a blank name on the pre-implementation Express server. It expected 400 with a field error. A valid draft write also returned 404 where 200 was required. The red commit was `fb3f840` and the implementation was `228c427`. This is planned test-first evidence. The earlier PA4 foreign-key incident below records an unexpected defect. For atomic writes, the test separately re-reads the draft and public campaign after each rejected request.

**PA4 foreign-key test.** Codex initially reassigned every application's applicant in one SQL statement and expected a foreign-key violation. That operation also makes several applications share the same applicant and position. PostgreSQL raised the uniqueness error first. The [CI diagnosis](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513646001/job/145654286819) exposed the competing constraints. Commit `692de62` isolates each of nine records and asserts SQLSTATE 23503 independently for both keys (18 assertions). The production schema and the expected error code remained unchanged. The team rule now calls for one changed relationship per negative test.

**PA3 campaign deadline.** The mock accepted a campaign deadline after the first interview. A regression test submitted the invalid deadline and observed that the old implementation accepted it. The PA3 log records this among three failed checks. Commit `89454e6` corrected the validation and replay timeline. The automated test in `checks/foundation.test.mjs` now expects HTTP 400 with a field error on `closesAt`. The team already had an API-example testing rule; the regression test captured the specific date constraint. [PA3 log, final review](../PA3/AI-LOG.md)

For PA4, the owner of each incident records the change, the check that caught it, the failing run or commit, the fix commit, and the resulting rule or reason to keep the current rules. The final review needs at least three verified incidents across two milestones.

## 6. Human gates

Quang personally approved placing Student B's A09 in the rejected state and declined Codex's earlier submitted-state proposal. This keeps the shortlist and outstanding screening work consistent with the PA3 walkthrough. See the dated PA4 brief and AI log entry, and the contract in `1d2833d`.

In PA3 Quang supplied the final review and the team retained the scoring decision. Cường explicitly rejected an extra schedule-export endpoint and kept the existing browser CSV export. These decisions are recorded in the [PA3 AI log](../PA3/AI-LOG.md), in the final review and the interview scheduling entries respectively.

For PA4 the team will record who actually authorized a database reset, a schedule confirmation or publication of results when these actions occur. Include the matching decision or log entry.

## 7. What we would change

We would enable the shared test workflow at the first milestone that has a runnable command, so later contributors can trace a regression from its first failing push to its fix. The team already had runnable PA3 tests before this workflow was enabled during PA4.
