# ClubFlow PA5 self-assessment

## Team

- 24127336 — Nguyễn Thái Cường
- 24127523 — Trần Vinh Quang
- 24127540 — Lê Tấn Thành

Working draft, 4 December 2026. The team will enter marks after checking the final build and its evidence.

| Criterion | Maximum | Claimed | Evidence to verify |
| --- | ---: | ---: | --- |
| 1. Rules file and its changes | 15 | — | Inspect the rules changes at `074f44f` and `107f41e` and trace two individual lines to incidents or log entries. |
| 2. Gates that run and can fail | 25 | — | Seed [red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47512661074) and [green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47513730617). R1 [red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516171890) and [green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856) runs show the PostgreSQL gate detecting the missing campaign endpoint while the mock stays green. All four runs are PA4. Formatter, lint, final gate output and multi-milestone CI history remain pending. |
| 3. Self-review | 25 | — | Check the PA2 review at `b297635` and PA3 fixes at `a21022e` and `89454e6`. For each selected incident, identify the check and resulting rule or reason for keeping existing rules. |
| 4. Whole-project AI log | 20 | — | PA3's submission includes PA2's log. Compare the cumulative final log with the earlier submissions and match dated entries to commits. |
| 5. Human gates | 10 | — | Trần Vinh Quang reviewed and committed the failing C2 test in `15a228a`, approved the implementation, and committed it separately in `5a351ff`. The identical test passed on the built client locally. [Human review and replay](HARNESS.md#c2-session-expiry). |
| 6. Harness commit history | 5 | — | The shared dossier is in `1ec7f41`. For C4, test commit `ceae6be` precedes implementation `4029621`; both passed through the same workflow. [Red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517510274) and [green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517781959). |

**Total:** Pending out of 100.

Quang reviewed and pushed the clock tests in `703909b` after the contract commit `114e8a3`. The PostgreSQL job failed on missing-route assertions. He then approved and pushed the backend repair in `cde3f69`. The same tests passed on PostgreSQL 17. Both runs belong to PA4 development. [Red](https://github.com/TVinhQuang/ClubFlow/actions/runs/47536011339/job/145723481574) · [Green](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238/job/145729220224)

**What we did not manage:** Pending final review. Hosted CI now includes a red-to-green seed check during PA4. The final gate transcript and the PA6 demo build remain pending.
