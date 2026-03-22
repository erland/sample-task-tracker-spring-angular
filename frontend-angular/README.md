# Angular frontend workspace

This workspace is now the primary frontend for the sample task tracker application.

Current scope after Step 14:

- Angular workspace created alongside the existing React frontend
- standalone bootstrap, router, and application shell in place
- route skeleton matching the React frontend structure
- shared API models and central Angular service layer in place
- shared UI components and cross-cutting helpers ported:
  - page header
  - breadcrumbs
  - loading state
  - status message
  - entity link list
  - form card / form actions
  - date formatting helper
  - submit-state helper
- overview page now loads real backend data and renders a live Angular dashboard
- Teams feature ported end to end:
  - teams list
  - team detail
  - team create/edit with Angular reactive forms
- Users feature ported end to end:
  - users list
  - user detail
  - user create/edit with Angular reactive forms
- Projects feature ported end to end:
  - projects list
  - project detail
  - project create/edit with Angular reactive forms
- Tasks feature ported with decomposed detail experience:
  - tasks list
  - task create/edit with Angular reactive forms
  - task detail split into summary, labels, dependencies, comments, and attachments panels
- Runtime page ported and route parity completed for the Angular shell
- Angular unit test safety net added:
  - API error mapping tests
  - date formatting tests
  - submit-state helper tests
  - task detail store tests

Included in Steps 13–14:

- Angular dev-server proxy configuration for `/api` and `/q`
- Angular Docker image for Nginx-based same-origin serving
- Docker Compose integration through the optional `frontend-angular` service

## Install

```bash
cd frontend-angular
npm install
```

## Start the Angular app

```bash
npm start
```

## Build

```bash
npm run build
```

## Test

```bash
npm install
npm run test:run
```

## Angular migration progress

Step 12 is now implemented: the Angular frontend now includes a focused unit-test safety net around shared helpers and the decomposed task detail store.

Build note: Angular 21.2.x expects a Vitest 4 peer when Vitest is installed. The frontend-angular workspace now pins `vitest` to `^4.1.0` to avoid the npm `ERESOLVE` conflict seen with Vitest 3.


## Development workflow

Start the backend locally first on port `8080`, then run:

```bash
cd frontend-angular
npm install
npm start
```

The Angular CLI dev server proxies `/api` and `/q` to `http://localhost:8080` via `proxy.conf.json`, so the frontend can keep using the same-origin API base of `/api`.

To expose the dev server on all interfaces:

```bash
npm run start:host
```

## Docker workflow

Build and start the database, backend, and Angular frontend with the default Compose stack:

```bash
docker compose up --build
```

The Angular frontend is now the default UI on `http://localhost:8081`.

The Angular Docker image serves the built app through Nginx and proxies `/api` and `/q` to the backend container, so the browser talks to a same-origin frontend endpoint.

## Build outputs

The Angular production build uses the Angular CLI application builder and writes browser assets under `dist/frontend-angular/browser`. The Dockerfile copies that browser output into the Nginx web root.

## Angular migration progress

Step 13 is now implemented: the Angular frontend has both a local dev proxy path and a Docker/Nginx runtime path, while React remains available in parallel for comparison during the migration.


## Final migration status

Step 14 is now implemented: Angular is the active frontend, Docker and documentation default to Angular, and the previous React app has been retired into `frontend-react-archived/` for reference only.
