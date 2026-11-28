# ClubFlow PA3

ClubFlow is developed as one React project. The repository root is the course workspace's `src/` directory. Assignment documents and submitted ZIPs are in the sibling `pa/` directory. The final PA2 source is available in Git at `b297635`.

## Run the app

Use Node 22.12 or newer. From this repository, run `npm run mock` in one terminal. In another, run `npm ci --prefix client` and `npm run dev`. Open the URL printed by Vite. To view the build, run `npm run build` and `npm run preview`. Start the mock before using the development server or preview.

Open [FRONTEND.md](FRONTEND.md) for demo accounts, browser routes and the module handoff. See [docs/api/](docs/api/README.md) for the API contract. Frontend source lives in `client/src/`, and the production build goes to `client/dist/`.

Before adding a feature, read [the team's development rules](AGENTS.md) for the existing UI, API-based tests and directory layout.

## Verify

Run `npm test` from this repository for the mock and API contract checks. The browser check and its optional local HTML validation are described in FRONTEND.md.
