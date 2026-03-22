# Step 13 — Clean out Quarkus leftovers and normalize Spring conventions

## Summary

This step finishes the framework migration cleanup so the active project no longer presents itself as a mixed Quarkus/Spring backend or a mixed React/Angular frontend.

## Changes made

- removed the remaining backend runtime fallback to `QUARKUS_HTTP_PORT` from `application.properties`
- simplified the seed flag property to Spring-first configuration only
- updated seeded sample text that still referred to Quarkus services or the React frontend
- renamed the migrated API test from `HealthResourceTest` to `HealthControllerTest`
- updated active documentation to describe the current Spring Boot + Angular runtime:
  - `README.md`
  - `docs/architecture-notes.md`
  - `docs/demo-smoke-checklist.md`
  - `docs/development_plan.md`

## Normalized conventions after this step

- backend runtime is described as Spring Boot throughout active docs
- backend web layer is described as Spring MVC controllers rather than JAX-RS resources
- repository layer is described as Spring Data JPA rather than Panache
- frontend runtime is described as Angular rather than React
- environment configuration prefers Spring-native names

## Intentional non-goals

This step does **not** remove historical references inside the migration notes themselves, because those documents intentionally describe the path from the former Quarkus-based implementation to the current Spring-based one.

## Recommended local verification

```bash
cd backend
grep -R "quarkus\|Quarkus\|jakarta.ws.rs\|Panache" src/main README.md ../docs/architecture-notes.md ../docs/demo-smoke-checklist.md ../docs/development_plan.md || true
mvn test
```

Then verify the full stack:

```bash
docker compose up --build
```

Manual checks:

- frontend loads at `http://localhost:8081`
- health loads at `http://localhost:8081/q/health`
- teams/users/projects/tasks pages still work
- create/edit flows still reach the backend
