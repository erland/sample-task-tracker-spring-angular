# Sample Architecture Browser Project

This repository contains a compact but relationship-rich sample application intended for **architecture browser** and **code exploration** scenarios.
It provides a demonstrable full-stack project with:

- a **Spring Boot** backend
- an **Angular 21 standalone** frontend
- **PostgreSQL** persistence
- **Flyway** migrations
- startup **seed data** for demo readiness
- Docker packaging for the full stack

The Angular conversion is now the primary frontend implementation.
The earlier React frontend has been retired from the active runtime and kept only as an archived reference under `frontend-react-archived/`.

## Repository structure

```text
sample-architecture-browser-project/
  docs/
    functional_specification.md
    development_plan.md
    demo-smoke-checklist.md
    architecture-notes.md
  backend/
  frontend-angular/
  frontend-react-archived/
  docker-compose.yml
  README.md
```

## Functional scope currently included

Implemented so far:

- backend domain model for teams, users, user profiles, projects, project details, tasks, labels, comments, attachments, and task dependencies
- Flyway-managed schema migrations
- REST API for teams, users, projects, tasks, labels, comments, attachments, and dependencies
- startup seed data for a meaningful initial environment
- Angular frontend shell, navigation, list/detail views, editing flows, runtime page, and decomposed task detail experience
- focused backend and Angular unit-test safety nets
- Docker packaging for PostgreSQL, backend, and Angular frontend

## Runtime architecture

### Services

- **PostgreSQL**
  - database: `sampletracker`
- **Backend**
  - Spring Boot REST API
  - Flyway migrations at startup
  - Spring Actuator health exposed under `/q/health` for compatibility
- **Frontend**
  - Angular standalone app built with Angular CLI
  - served by Nginx with same-origin `/api` and `/q` proxying to the backend

### Default URLs

When started with Docker Compose:

- Angular frontend + API: `http://localhost:8081`
- Same-origin API root: `http://localhost:8081/api`
- Same-origin backend health: `http://localhost:8081/q/health`
- PostgreSQL: `localhost:5432`

## Quick start with Docker

### 1. Build and start the default stack

```bash
docker compose up --build
```

### 2. Open the application

- Angular frontend + API: `http://localhost:8081`
- Same-origin API: `http://localhost:8081/api`

### 3. Stop everything

```bash
docker compose down
```

### 4. Reset database and reseed from scratch

```bash
docker compose down -v
docker compose up --build
```

## Local development

### Backend

Prerequisites:

- Java 21 preferred
- Maven 3.9+

Run:

```bash
cd backend
mvn spring-boot:run
```

Useful URLs while running locally:

- API health: `http://localhost:8080/q/health`
- sample health resource: `http://localhost:8080/api/health`
- teams endpoint: `http://localhost:8080/api/teams`
- projects endpoint: `http://localhost:8080/api/projects`

### Frontend

Prerequisites:

- Node.js 22+
- npm 10+

Run:

```bash
cd frontend-angular
npm install
npm start
```

The Angular CLI dev server proxies `/api` and `/q` to `http://localhost:8080` via `proxy.conf.json`, so the frontend can keep using the same-origin API base of `/api`.

To expose the dev server on all interfaces:

```bash
cd frontend-angular
npm install
npm run start:host
```

## Running tests

### Backend

```bash
cd backend
./mvnw test
```

If the Maven wrapper is not present in your local copy, use:

```bash
cd backend
mvn test
```

### Angular frontend

```bash
cd frontend-angular
npm install
npm run test:run
npm run build
```

## Angular frontend Docker build

```bash
cd frontend-angular
docker build -t sample-task-tracker-frontend .
```

The Angular Docker image serves the built application behind Nginx and proxies `/api` and `/q` to the Spring Boot backend container in Docker Compose.

## Demo smoke checks

After startup, these checks should work:

```bash
curl http://localhost:8081/q/health
curl http://localhost:8081/api/teams
curl http://localhost:8081/api/users
curl http://localhost:8081/api/projects
curl http://localhost:8081/api/tasks
curl http://localhost:8081/api/labels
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
(cd backend && mvn clean test package) && (cd frontend-angular && npm install && npm run build && npm run test:run)
```

## Backend Docker packaging

```bash
cd backend
docker build -t sample-task-tracker-backend .
```

The backend Docker image now packages the Spring Boot application as an executable JAR and runs it with `java -jar`.

## Environment variables

Root `.env` values used by Docker Compose:

- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `FRONTEND_PORT`

Backend runtime values consumed by Spring Boot:

- `SERVER_PORT`
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USERNAME`
- `DB_PASSWORD`
- `SAMPLETRACKER_SEED_ENABLED`

Compatibility note:

- `QUARKUS_HTTP_PORT` is still accepted as a fallback by `application.properties`, but Docker and local development should now prefer `SERVER_PORT`.

## Notes and caveats

- The backend Docker image is now Spring Boot JAR-based rather than Quarkus `quarkus-app`-based.
- The Angular Docker image serves a built SPA behind Nginx and proxies `/api` and `/q` through the same origin.
- Seed data is intended for demo/sample use, not production use.
- `frontend-react-archived/` is kept only as a historical reference. It is no longer part of the active Docker or development workflow.
