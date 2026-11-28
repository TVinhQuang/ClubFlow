# ClubFlow PA3

This is the active React application. The surrounding course workspace keeps assignments and submitted ZIPs under `pa/` and the two checkouts under `src/`. The standalone PA2 prototype is in `src/PA2-reference/`. Commit `b297635` also records the final PA2 source in this repository's history.

## Run the app

Use Node 22.12 or newer. From this repository, run `npm run mock` in one terminal. In another, run `npm ci --prefix client` and `npm run dev`. Open the URL printed by Vite. To view the build, run `npm run build` and `npm run preview`. Start the mock before using the development server or preview.

Open [FRONTEND.md](FRONTEND.md) for demo accounts, browser routes and the module handoff. See [docs/api/](docs/api/README.md) for the API contract. Frontend source lives in `client/src/`, and the production build goes to `client/dist/`.

## Verify

Run `npm test` from this repository for the mock and API contract checks. The browser check and its optional local HTML validation are described in FRONTEND.md.
