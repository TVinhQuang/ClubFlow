# ClubFlow PA5 self-assessment

## Team

- 24127336 — Nguyễn Thái Cường
- 24127523 — Trần Vinh Quang
- 24127540 — Lê Tấn Thành

Working draft, 6 December 2026. The team will enter marks after checking the final build and its evidence.

| Criterion | Maximum | Claimed | Evidence to verify |
| --- | ---: | ---: | --- |
| 1. Rules file and its changes | 15 | — | The timeline ties the single-foreign-key rule to the PostgreSQL incident and the restart-without-seeding check to Quang's clock decision. [Rules timeline](HARNESS.md#4-rules-file-timeline) |
| 2. Gates that run and can fail | 25 | — | Seed [red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47512661074) and [green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513730617). R1 [red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516171890) and [green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856) runs show the PostgreSQL gate detecting the missing campaign endpoint while the mock stays green. All four runs are PA4. Formatter, lint, final gate output and multi-milestone CI history remain pending. |
| 3. Self-review | 25 | — | The dossier records the PA3 deadline validation, PA4 foreign-key check and PA4 C2 expiry notice. Each record identifies the expected result and what the check found. [Incidents and repairs](HARNESS.md#5-self-review) |
| 4. Whole-project AI log | 20 | — | PA3's submission includes PA2's log. Compare the cumulative final log with the earlier submissions and match dated entries to commits. |
| 5. Human gates | 10 | — | Trần Vinh Quang reviewed and committed the failing C2 test in `15a228a`, approved the implementation, and committed it separately in `5a351ff`. The identical test passed on the built client locally. [Human review and replay](HARNESS.md#c2-session-expiry). |
| 6. Harness commit history | 5 | — | The shared dossier is in `1ec7f41`. For C4, test commit `ceae6be` precedes implementation `4029621`; both passed through the same workflow. [Red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517510274) and [green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517781959). |

**Total:** Pending out of 100.

The foundation audit reconciled dated changes to the root rules with Git, including the marking-layout change and its revert. In `92f27df` Quang delegated routine assigned-branch commits and retained decisions on shared work and irreversible actions. The PA4 and PA5 working logs distinguish his authorization from Codex's execution. [Timeline](HARNESS.md#4-rules-file-timeline) · [Human gates](HARNESS.md#6-human-gates)

Quang reviewed and pushed the clock tests in `703909b` after the contract commit `114e8a3`. The PostgreSQL job failed on missing-route assertions. He then approved and pushed the backend repair in `cde3f69`. The same tests passed on PostgreSQL 17. Both runs belong to PA4 development. [Red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47536011339/job/145723481574) · [Green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238/job/145729220224)

**What we did not manage:** Pending final review. Hosted CI now includes a red-to-green seed check during PA4. The final gate transcript and the PA6 demo build remain pending.

The 6 December rules revision applies to all three members. Each affected owner participates in shared decisions. The first hosted run of the new S1 regressions passed. HARNESS records it as a regression run and assigns CSV verification to Thành. [Rules and evidence](HARNESS.md#4-rules-file-timeline) · [PostgreSQL run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47546426451/job/145755954473)
