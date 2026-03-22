# Step 14 — Spring migration parity verification and low-risk follow-up cleanup

## Purpose

This document closes the Spring migration by defining the parity checks that the migrated backend must satisfy and by recording the remaining low-risk follow-up cleanup items.

This repository now presents Spring Boot as the active backend runtime, Spring MVC as the HTTP layer, Spring Data JPA as the repository layer, and Angular as the active frontend.

## Migration completion summary

The migration has completed the framework replacement across:

- build and dependency management
- runtime bootstrap and configuration
- dependency injection
- web controllers
- repository layer
- transaction boundaries and fetch plans
- validation and request binding
- global error handling
- seed/bootstrap startup behavior
- Spring-based backend test foundations
- Docker packaging and local development runtime
- active documentation cleanup

## Required local parity verification

The static source migration is complete in this artifact, but parity still needs to be verified locally because Maven and Docker were not executed in this environment.

### 1. Backend compile and test verification

Run:

```bash
cd backend
mvn clean test package
```

Expected outcome:

- project compiles
- Spring Boot test suite passes
- Flyway migrations apply during tests
- packaged executable JAR is produced

### 2. Local backend runtime verification

Run:

```bash
cd backend
mvn spring-boot:run
```

Verify:

```bash
curl http://localhost:8080/q/health
curl http://localhost:8080/api/health
curl http://localhost:8080/api/teams
curl http://localhost:8080/api/users
curl http://localhost:8080/api/projects
curl http://localhost:8080/api/tasks
curl http://localhost:8080/api/labels
```

Expected outcome:

- Spring Boot starts cleanly
- `/q/health` returns healthy status for compatibility
- `/api` endpoints return JSON payloads without lazy-loading or serialization failures
- seed data is present when `sampletracker.seed.enabled=true`

### 3. Angular frontend verification

Run:

```bash
cd frontend-angular
npm install
npm run build
npm run test:run
npm start
```

Verify in the browser:

- overview page loads
- teams/users/projects/tasks lists populate
- detail pages render related data
- edit forms submit successfully
- task comments, labels, attachments, and dependencies work

### 4. Full-stack Docker parity verification

Run:

```bash
docker compose up --build
```

Verify:

```bash
curl http://localhost:8081/q/health
curl http://localhost:8081/api/teams
curl http://localhost:8081/api/users
curl http://localhost:8081/api/projects
curl http://localhost:8081/api/tasks
curl http://localhost:8081/api/labels
```

Expected outcome:

- PostgreSQL starts
- backend container builds from Spring Boot sources and starts successfully
- Angular container serves the application through Nginx
- same-origin `/api` and `/q` proxying works

## Endpoint parity checklist

The following behaviors should match the baseline migration inventory closely enough that the Angular frontend does not require contract-specific workarounds:

- `/api/health` still returns the sample health payload
- `/q/health` remains available for runtime and Docker health checks
- `/api/teams` CRUD works
- `/api/users` CRUD works
- `/api/projects` CRUD works
- `/api/tasks` CRUD works
- task collaboration endpoints for comments, labels, attachments, and dependencies still work
- validation failures still return structured error payloads
- not found, conflict, and bad request failures still return stable JSON error bodies

## Error handling parity checks

Confirm that the backend still returns an error payload shape with these fields:

- `code`
- `message`
- `details`

Recommended manual checks:

- create a duplicate team or label to verify `409 CONFLICT`
- request a missing entity id to verify `404 NOT_FOUND`
- submit invalid ids or malformed request bodies to verify `400 BAD_REQUEST` or `400 VALIDATION_ERROR`

## Persistence and transaction checks

Pay special attention to these migration-sensitive areas:

- list and detail endpoints that traverse nested associations
- create/update flows that immediately return mapped entities
- task detail reads that include project, assignee, labels, comments, attachments, and dependencies
- seed startup idempotency

Expected outcome:

- no `LazyInitializationException`
- no missing related data caused by fetch plan changes
- no duplicate seed inserts on restart

## Accepted migration differences

These differences are acceptable after the migration:

- the backend runtime is now Spring Boot instead of Quarkus
- controller implementation classes use Spring MVC conventions rather than JAX-RS
- repository implementation style uses Spring Data JPA rather than Panache
- tests are Spring Boot based rather than Quarkus based

These are framework changes, not application behavior regressions.

## Low-risk follow-up cleanup backlog

These items are intentionally deferred until after parity is confirmed and are safe, incremental improvements rather than part of the core migration:

1. Split `TaskCollaborationService` into narrower services for labels, comments, attachments, and dependencies.
2. Split `ApiMapper` into domain-focused mappers to reduce breadth and improve cohesion.
3. Add dedicated Spring MVC slice tests for controller-specific request and error behavior.
4. Introduce Testcontainers-backed integration tests if you want higher-confidence DB realism.
5. Review repository query methods and replace any overly broad fetch plans with more targeted read paths after real usage confirms safe optimizations.
6. Consider whether the archived React frontend should remain in the repository or be moved to a separate archival branch or snapshot.

## Completion criteria

The migration can be considered complete when all of the following are true locally:

- `mvn clean test package` passes in `backend/`
- `mvn spring-boot:run` starts successfully
- Angular build and tests pass
- Docker Compose full-stack startup works
- CRUD and task collaboration smoke checks pass
- no active backend source files depend on Quarkus or JAX-RS runtime infrastructure

## Final status

From a source-structure perspective, the migration is complete and the repository now reflects a Spring-first implementation.

The only remaining work in this step is execution verification in a local environment, followed by any low-risk cleanup chosen from the backlog above.
