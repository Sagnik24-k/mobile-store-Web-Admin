# SM Mobile web portal

Portal for the shop owner and reception: employees, roles, settings and audit log, with repair work to
follow. Built with React, Vite and TypeScript. All rules and data come from the backend (SUMIT-BACKEND).

## Run

Needs Node.js 24 and a running backend.

1. `npm install`
2. Copy `.env.example` to `.env` and set `API_URL` to the backend's address.
3. `npm run dev`

To work on all projects, clone this repository into `apps/portal` of the backend project. Its
`npm run setup` and `npm run check` then include the portal.

`npm run build` checks types and builds into `dist`. In production, serve `dist` and send `/api` to the
backend from the same address, because the login cookie only works on one address. Send unknown paths
to `index.html`.

## Rules

- **Nothing hardcoded.** Addresses come from `.env`; roles, limits and colors come from the backend.
- **Do not edit `src/api-client`.** It is copied from the backend project, where `npm run client`
  refreshes it.
- Hiding a page is only a convenience. The backend checks every permission.
