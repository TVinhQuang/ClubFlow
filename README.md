# ClubFlow

## PA3 React application

Start the mock with `node mock/server.mjs` at the repository root. In a second terminal, enter `client/`, run `npm ci` and then `npm run dev`. The terminal prints the address of the React application.

For demo accounts, direct routes, build instructions and feature integration, see [FRONTEND.md](FRONTEND.md). The executable API examples are in [docs/api/](docs/api/README.md).

## PA2 responsive prototype archive

ClubFlow helps one student club prepare a recruitment campaign, review applications and confirm an interview schedule. This repository contains all three members' work, integrated from GitHub main at 16a87f2 on 9 November 2026, followed by the final local review. Both feature/b-applications and feature/c are ancestors of that merge; no member branch was replaced or discarded.

## Open the prototype

**Open index.html directly from the extracted ClubFlow folder.** No build, installation or network connection is required. The three PA2 screens contain their full sample content with JavaScript disabled, and navigation uses relative HTML links.

To try the additional interactions, use Node.js **22 or newer**:

~~~sh
npm run dev
~~~

Open <http://127.0.0.1:4173/>. On Windows, use npm.cmd run dev if PowerShell blocks npm.ps1. No npm install is needed. JavaScript ES modules require this HTTP server; the static version opens through file://.

The initial sample account is an Executive. The account menu and login.html switch between provided Executive, Applicant and Interviewer accounts. This is a local prototype: there is no secure authentication, backend, email delivery or actual CV upload.

## Screens and ownership

| Page | Purpose / original owner |
| --- | --- |
| [index.html](index.html) | Screen 1: campaign details, departments, positions, quotas, Draft, Preview and Publish - Trần Vinh Quang, 24127523 |
| [applications.html](applications.html) | Screen 2: statistics, search/filter/sort, pagination, CV/detail panel, internal notes and screening decisions - Lê Tấn Thành, 24127540 |
| [schedule.html](schedule.html) | Screen 3: availability, rooms, draft generation, conflicts, manual assignments, export and confirmation - Nguyễn Thái Cường, 24127336 |
| discover.html, recruitment.html, events.html | Public club overview, recruitment positions and recruitment timeline |
| login.html, profile.html | Sample account selection and role-aware profile |
| apply.html, my-applications.html | Applicant submission and personal application tracking |
| interviews.html, results.html | Assigned interview assessments and Executive result publication |

Cường's integration commits also completed supplementary pages and shared contracts; attribution is retained in Git history and [AI-LOG.md](AI-LOG.md). Final integration preserves these implementations and corrects reproducible inconsistencies.

## Project configuration and source layout

Static HTML, custom CSS and vanilla JavaScript ES modules; no runtime dependencies, framework or CDN. Local Inter fonts, SVG icons and images are included. The website uses blue #006bff, navy #181c31, light/dark tokens and a 1440px content limit. [AGENTS.md](AGENTS.md) describes the design, responsive layouts, interactions and data rules in detail.

~~~text
ClubFlow/
  *.html                  12 generated pages; index.html starts the scored flow
  AGENTS.md               standalone product, design and development rules
  PROTOTYPE.md            PA2 scope, opening instructions, screens and CSS
  SELF_ASSESSMENT_REPORT.md
  brief.md, AI-LOG.md      actual requests and assistant-use record
  assets/                 local fonts, images, favicon and licences
  src/app.js              service creation, role guard and feature mounting
  src/templates/          shared header, workflow, main and footer
  src/shared/             UI, sample accounts, session and notifications
  src/features/           campaign, applications, schedule, public and role pages
  src/styles/             shared tokens/base/shell and feature stylesheets
  scripts/                local server, generation, checks, build and validation
  tests/                  Node behavior/regression tests
  screenshots/            3 scored pages x 3 widths, JavaScript disabled
  checks/                 browser audit, verification notes and W3C reports
  docs/                   development and finalization records
  .git/                   original team history, included in the submission ZIP
~~~

Edit feature views and src/templates/layout.js, then regenerate the root HTML. Generated HTML is included as static source so the marker can open it without a build. Each interactive feature mounts through mount(container, services) and uses shared stores rather than another page's DOM.

| Command | Purpose |
| --- | --- |
| npm run dev | Serve the interactive prototype on port 4173 |
| npm run generate | Generate all 12 static HTML pages |
| npm test | Run behavior and regression tests |
| npm run check | Check references, unique IDs, labels and CSS structure |
| npm run build | Generate and copy the static site into dist/ |
| npm run validate:w3c | Submit generated sample HTML to the public W3C Nu validator |

## PA2 submission

[PROTOTYPE.md](PROTOTYPE.md) and [SELF_ASSESSMENT_REPORT.md](SELF_ASSESSMENT_REPORT.md) define the submission and evidence. [checks/FINAL_REVIEW.md](checks/FINAL_REVIEW.md) records the final verification, and [screenshots/README.md](screenshots/README.md) identifies the nine images. The later ClubFlow brief and course notice replace the original-topic/PA1 resubmission requirement: PA1 artifacts are excluded.

The submission archive contains the ClubFlow/ folder itself, including hidden .git, the application, required documents and evidence; node_modules and unrelated local material are excluded. Quang accepted the completed work and requested its final local commit on 9 November 2026. The archive is refreshed with that commit; publication to GitHub remains separate.
