# Step 12 — Docker packaging and local development runtime

## What changed

### Backend Docker packaging

- replaced the Quarkus `quarkus-app` Docker packaging flow with Spring Boot executable JAR packaging
- backend Docker build now runs `mvn clean package`
- runtime image now starts with `java -jar /app/app.jar`
- removed the old Quarkus runtime expectation of `target/quarkus-app/` and `quarkus-run.jar`

### Docker Compose

- backend container environment now uses `SERVER_PORT=8080`
- backend container now uses `SAMPLETRACKER_SEED_ENABLED=true`
- retained the existing Postgres wiring for `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, and `DB_PASSWORD`
- preserved same-origin frontend routing through the Angular Nginx container

### README and local development

- updated the backend local development command from `mvn quarkus:dev` to `mvn spring-boot:run`
- updated the repository README to describe Spring Boot rather than Quarkus in the active runtime
- documented the new backend Docker packaging flow
- documented that `QUARKUS_HTTP_PORT` is still accepted as a compatibility fallback but is no longer the preferred runtime variable

## Why this is the Step 12 boundary

This step intentionally focuses on packaging and runtime wiring:

- Docker build and launch assumptions
- Compose environment variables
- local development instructions
- same-origin `/api` and `/q` routing preservation

It does **not** try to do the final broad cleanup of every remaining Quarkus wording or reference in the repository. That belongs to Step 13.

## Verification to run locally

### Backend build

```bash
cd backend
mvn clean package
```

### Backend local runtime

```bash
cd backend
mvn spring-boot:run
```

Verify:

```bash
curl http://localhost:8080/q/health
curl http://localhost:8080/api/teams
```

### Full stack Docker runtime

```bash
docker compose build backend frontend
docker compose up --build
```

Verify:

```bash
curl http://localhost:8081/q/health
curl http://localhost:8081/api/teams
curl http://localhost:8081/api/projects
curl http://localhost:8081/api/tasks
```
