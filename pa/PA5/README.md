# PA5 · Test harness and AI dossier

The [harness](HARNESS.md) records CI evidence for the seed, R1, C4 and subsequent regressions. Each push runs the mock and contract examples in one job and Express HTTP tests against PostgreSQL 17 in another. [GitHub Actions workflow](../../.github/workflows/clubflow.yml)

Quang maintains CI and the rules history. His C1–C4 browser gate runs against Express and includes signing in after the signing key changes. Thành owns format/lint and reconciliation of previously submitted AI logs. He will also record the CSV export results once the Express route is integrated. Cường documents incidents and captures `checks/gates-final.txt` from a clean checkout after the team approves the `final` tag. [Passing browser job](https://github.com/TVinhQuang/ClubFlow/actions/runs/47540522034/job/145737526201) · [PA4 member handoff](../PA4/README.md)

Use the [submission branch layout](../../README.md#submission-branches) for the build used in the PA6 demo.
