# Sample Architecture Browser Project

This repository contains a compact but relationship-rich sample application intended for **architecture browser** and **code exploration** scenarios.
It provides a demonstrable full-stack project with:

- a **Quarkus** backend
- a **React + TypeScript + Vite** frontend
- **PostgreSQL** persistence
- **Flyway** migrations
- startup **seed data** for demo readiness
- Docker packaging for the full stack

The current package includes implementation work through **Step 14 — Cross-cutting cleanup and architecture-oriented polish**.

## Repository structure

```text
sample-architecture-browser-project/
  docs/
    functional_specification.md
    development_plan.md
    demo-smoke-checklist.md
    architecture-notes.md
  backend/
  frontend/
  frontend-angular/
  docker-compose.yml
  .env.example
  README.md
```

## Functional scope currently included

Implemented so far:

- backend domain model for teams, users, user profiles, projects, project details, tasks, labels, comments, attachments, and task dependencies
- Flyway-managed schema migrations
- REST API for teams, users, projects, tasks, labels, comments, attachments, and dependencies
- startup seed data for a meaningful initial environment
- frontend shell, navigation, list/detail views, and editing flows
- focused backend/frontend tests from the earlier steps
- Docker packaging for PostgreSQL, backend, React frontend, and Angular frontend

## Runtime architecture

### Services

- **PostgreSQL**
  - database: `sampletracker`
- **Backend**
  - Quarkus REST API
  - Flyway migrations at startup
  - health endpoints under `/q/health`
- **Frontend (React)**
  - Vite-built React app served by Nginx
  - built against `VITE_API_BASE_URL` (Docker/demo default: `/api`)
- **Frontend (Angular)**
  - Angular standalone app built with Angular CLI
  - served by Nginx with same-origin `/api` and `/q` proxying to the backend

### Default URLs

When started with Docker Compose:

- React frontend + API: `http://localhost:8081`
- Angular frontend + API: `http://localhost:8082` when the Angular Docker profile is enabled
- Same-origin API root: `http://localhost:8081/api` or `http://localhost:8082/api`
- Same-origin backend health: `http://localhost:8081/q/health` or `http://localhost:8082/q/health`
- PostgreSQL: `localhost:5432`

## Demo readiness

The backend seeds example data on normal startup when the database is empty.
This means the application is useful immediately after the first boot.

Seed data defaults:

- enabled in normal runtime
- disabled in `%test`
- skipped automatically if the database already contains teams

The seeded data gives you:

- multiple teams
- multiple users with profiles
- several projects with project details
- project memberships
- multiple tasks
- labels
- comments
- attachment metadata
- task dependency links

## Quick start with Docker

### 1. Copy environment defaults

```bash
cp .env.example .env
```

### 2. Build and start the default stack (React frontend)

```bash
docker compose up --build
```

### 3. Open the default application

- React frontend + API: `http://localhost:8081`
- Same-origin API: `http://localhost:8081/api`

### 4. Start the Angular Docker frontend as well

```bash
docker compose --profile angular up --build
```

Open:

- Angular frontend + API: `http://localhost:8082`
- Same-origin API: `http://localhost:8082/api`

### 5. Stop everything

```bash
docker compose down
```

### 6. Reset database and reseed from scratch

```bash
docker compose down -v
docker compose up --build
```

## Local development

## Backend

Prerequisites:

- Java 21 preferred
- Maven 3.9+

Run:

```bash
cd backend
mvn quarkus:dev
```

Notes:

- The backend is compiled with `maven.compiler.release=21`.
- `backend/.mvn/jvm.config` enables `-Dnet.bytebuddy.experimental=true` to reduce friction on newer JDKs.
- For the least friction, use **JDK 21**.

Useful URLs:

- API health: `http://localhost:8081/q/health`
- sample health resource: `http://localhost:8081/api/health`
- teams endpoint: `http://localhost:8081/api/teams`
- projects endpoint: `http://localhost:8081/api/projects`

## Frontend

Prerequisites:

- Node.js 22+
- npm 10+

Run:

```bash
cd frontend
npm install
npm run dev
```

The frontend expects the backend API base URL from `VITE_API_BASE_URL`.
By default it uses:

```text
/api
```

## Angular frontend workspace (conversion baseline)

Step 1 of the Angular migration adds a parallel `frontend-angular/` workspace while keeping the React frontend as the active implementation.

Run:

```bash
cd frontend-angular
npm install
npm start
```

The Angular dev server now uses `proxy.conf.json` so the browser can call `/api` and `/q` against a backend running on `http://localhost:8080` without changing the frontend code.

If you want the Angular dev server reachable from other machines on your network or from a containerized dev shell, run:

```bash
cd frontend-angular
npm install
npm run start:host
```

The Angular conversion workspace now includes the application shell, shared service layer, shared UI helpers, the overview dashboard, the Teams/Users/Projects features end to end, the full Tasks feature including the decomposed detail page, the Runtime page, a focused Angular unit-test safety net, and Docker packaging that serves the Angular build through Nginx with same-origin `/api` routing.
The React frontend is still kept alongside Angular as the reference implementation until the final cleanup and dev-environment transition steps are completed.

## Running tests

## Backend

```bash
cd backend
./mvnw test
```

If the Maven wrapper is not present in your local copy, use:

```bash
cd backend
mvn test
```

## Frontend

```bash
cd frontend
npm install
npm run test:run
npm run build
```

## Angular frontend tests

```bash
cd frontend-angular
npm install
npm run test:run
```

The Angular test baseline focuses on the shared helper layer and the decomposed task detail orchestration logic first, so future refactors have a small but useful safety net.

## Angular frontend Docker build

```bash
cd frontend-angular
docker build -t sample-task-tracker-frontend-angular .
```

The Angular Docker image serves the built application behind Nginx and proxies `/api` and `/q` to the backend container in Docker Compose.

## Demo smoke checks

After startup, these checks should work:

```bash
curl http://localhost:8080/q/health
curl /api/teams
curl /api/users
curl /api/projects
curl /api/tasks
curl /api/labels
```

And in the frontend you should be able to:

- browse teams, users, projects, and tasks
- open detail views
- create and edit baseline entities
- add labels, comments, attachments, and dependencies on tasks

A more explicit checklist is provided in:

- `docs/demo-smoke-checklist.md`

A short structural guide is provided in:

- `docs/architecture-notes.md`

## Recommended one-shot verification

```bash
(cd backend && mvn clean test package) && (cd frontend && npm install && npm run build && npm run test:run)
```

Use `npm test` only when you want Vitest watch mode.

## Docker notes

### Backend image

- build image: Maven + Temurin 21
- runtime image: Temurin 21 JRE
- Flyway runs automatically on startup

### Frontend image

- build image: Node 22
- runtime image: Nginx Alpine
- SPA routing is handled by the Nginx config via `try_files`

## Environment variables

Root `.env` values used by Docker Compose:

- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `BACKEND_PORT`
- `FRONTEND_PORT`
- `VITE_API_BASE_URL`

Backend runtime values consumed by Quarkus:

- `QUARKUS_HTTP_PORT`
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USERNAME`
- `DB_PASSWORD`

## Notes and caveats

- The frontend Docker image bakes in `VITE_API_BASE_URL` at build time. In the Docker/demo setup it defaults to `/api` so the browser talks to the backend through the same Nginx origin.
  If you change backend host/port values for a deployed setup, rebuild the frontend image.
- Seed data is intended for demo/sample use, not production use.
- This package is meant as a structured sample project for architecture browsing rather than as a hardened production system.


## Docker same-origin API routing

The Docker/demo setup serves the frontend and proxies backend requests through the same Nginx origin on `http://localhost:8081`.

- frontend routes: `http://localhost:8081/`
- API routes: `http://localhost:8081/api/...`
- Quarkus health: `http://localhost:8081/q/health`

This avoids browser CORS issues in the packaged demo environment. The backend container is still reachable from the frontend container over the internal Docker network as `http://backend:8080`, but it is not published directly to the host by default.


## Angular migration progress

### Step 3 completed
- Added Angular API model types under `frontend-angular/src/app/core/models/api.ts`.
- Added Angular API configuration and runtime base-url token under `frontend-angular/src/app/core/api/api-config.ts`.
- Added shared Angular API error mapping under `frontend-angular/src/app/core/api/http-error.ts`.
- Added `TaskTrackerApiService` with typed methods mirroring the React frontend client layer.
- Updated Angular bootstrap to provide `HttpClient` with fetch-based transport.


## Angular migration progress

Step 10 is now implemented: the Angular `/tasks/:id` route is rebuilt as a decomposed feature with a task detail store plus separate summary, labels, dependencies, comments, and attachments panels.

Build note: Angular 21.2.x expects a Vitest 4 peer when Vitest is installed. The frontend-angular workspace now pins `vitest` to `^4.1.0` to avoid the npm `ERESOLVE` conflict seen with Vitest 3.
