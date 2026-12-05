# ClubFlow

The shared application is in [src/](src/README.md). Each milestone has its own AI log and self-assessment. All three members follow the [team working agreement](AGENTS.md).

## PA4 and PA5 responsibilities

| Member | Student ID | PA4 implementation and verification | PA5 evidence |
| --- | --- | --- | --- |
| Trần Vinh Quang | 24127523 | Express, PostgreSQL, five-account seed, JWT, campaigns and interview setup (C1–C4). Owns R1 and S1–S3 on the foundation endpoints. | Maintain GitHub Actions and the rules history, retain CI evidence and coordinate the demo build. |
| Lê Tấn Thành | 24127540 | Applications, screening, CV upload and download, outcomes and notifications (C5–C7, C11). Owns R2–R4, S4–S5, outcome publication under R8 and S1 verification for CSV export. | Add format and lint checks, reconcile cumulative logs against earlier submissions and document decisions made by members. |
| Nguyễn Thái Cường | 24127336 | Generate, edit and confirm the schedule, resolve conflicts and assess interviews (C8–C10). Owns R5–R7, the assessment portion of R8 and interviewer access under S4. | Maintain the test command, document incidents and fixes, and capture `checks/gates-final.txt` from a clean checkout of the final tag. |

Quang provides accounts, available times, rooms and interviewer assignments. Thành passes shortlisted applications to Cường by `applicationId`. Cường returns confirmed interviews and assessments under the same IDs for Thành's outcome flow. All three modules enforce the confirmation lock.

Each owner records genuine test failures before repairs, records regressions that pass at first run, and adds evidence to the milestone AI log, `BACKEND.md` and `HARNESS.md`. See the [PA4 handoff](pa/PA4/README.md).

## Milestone records

| Milestone | Team records |
| --- | --- |
| [PA1](pa/PA1/) | Proposal and wireframes |
| [PA2](pa/PA2/) | Prototype, AI log and self-assessment |
| [PA3](pa/PA3/) | React frontend, brief and handoff |
| [PA4](pa/PA4/) | Express backend and verification evidence |
| [PA5](pa/PA5/) | Test harness, AI dossier and self-assessment |

## Development

From the repository root, run `cd src`. The [application guide](src/README.md) covers setup, and the [API index](src/docs/api/README.md) lists the resource contracts. Git tracks the code and documentation. Course downloads, test caches and previously submitted ZIPs are kept locally.

## Submission branches

| Branch | Marking checkout |
| --- | --- |
| `submit/pa4` | Application at the repository root, `BACKEND.md`, brief, backend rules, cumulative log through PA4 and ten-criterion self-assessment. |
| `submit/pa5` | Same build as the PA6 demo, project rules, CI workflow, `HARNESS.md`, evidence in `checks/`, full-project log and six-criterion self-assessment. |

Prepare both branches from the same verified development commit. Place `client/`, `server/` and `docs/api/` at the submission root. Append new entries to the submitted logs in order and rebuild `client/dist/`. Once the team approves the demo build, a member tags the PA5 commit `final`.
