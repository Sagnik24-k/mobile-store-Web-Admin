# SUMIT-WEB-APP: web portal

Portal for the shop owner and reception: employees, roles, settings and audit log, with repair work to
follow. Built with React, Vite and TypeScript. All rules and data come from the backend (SUMIT-BACKEND).

## Run

Needs Node.js 24 and a running backend.

1. `npm install`
2. Copy `.env.example` to `.env` and set `API_URL` to the backend's address.
3. `npm run dev`

**Design preview:** with `npm run dev` running, open `/preview` (no login) to see the stock and accounts pages
that still wait for their backend. They use sample data and are not part of the build.

To work on the whole system, keep this folder as `SUMIT-WEB-APP` next to `SUMIT-BACKEND`. Its
`npm run setup` and `npm run check` then include this project.

`npm run build` checks types and builds into `dist`. In production, serve `dist` and send `/api` to the
backend from the same address, because the login cookie only works on one address. Send unknown paths
to `index.html`.

## Rules

- **Nothing hardcoded.** Addresses come from `.env`; roles, limits and colors come from the backend.
- **Do not edit `src/api-client`.** It is copied from the backend project, where `npm run client`
  refreshes it.
- Hiding a page is only a convenience. The backend checks every permission.
