# Spring Migration Baseline and Compatibility Inventory
This document establishes the migration baseline for moving the backend from Quarkus/JAX-RS/CDI/Panache to Spring Boot/Spring Web/Spring Data JPA while preserving current behavior as closely as practical.
## 1. Baseline summary
- **Current backend framework:** Quarkus 3.20.1
- **REST stack:** Jakarta REST / JAX-RS with Quarkus REST Jackson
- **DI/runtime:** CDI / Arc
- **Persistence:** JPA/Hibernate via Panache repositories
- **Validation:** Hibernate Validator / Jakarta Validation
- **Database:** PostgreSQL in runtime, H2 in tests
- **Schema migration:** Flyway
- **Health:** SmallRye Health under `/q/health` plus app endpoint `/api/health`
- **Build:** Maven, Quarkus fast-jar packaging
- **Frontend integration:** Angular app calls backend through same-origin `/api` base URL and Nginx proxy
## 2. Current backend dependency inventory
From `backend/pom.xml`:
- Quarkus BOM: `io.quarkus.platform:quarkus-bom:3.20.1`
- Runtime dependencies:
  - `quarkus-arc`
  - `quarkus-rest-jackson`
  - `quarkus-hibernate-orm-panache`
  - `quarkus-jdbc-postgresql`
  - `quarkus-smallrye-health`
  - `quarkus-hibernate-validator`
  - `quarkus-flyway`
- Test dependencies:
  - `quarkus-junit5`
  - `rest-assured`
  - `quarkus-jdbc-h2`
- Build plugin:
  - `quarkus-maven-plugin` with `build`, `generate-code`, and `generate-code-tests` goals
### Migration meaning
- Maven must switch from Quarkus BOM/plugin management to Spring Boot dependency management or parent POM.
- Quarkus fast-jar packaging assumptions must be removed from Docker and build docs.
- H2 test setup currently encoded in Quarkus `%test.` properties will need Spring equivalents.
## 3. Quarkus-specific code inventory
### 3.1 JAX-RS resources to convert into Spring MVC controllers
- `HealthResource.java` → base path `/api/health`
- `LabelResource.java` → base path `/api/labels`
- `ProjectResource.java` → base path `/api/projects`
- `TaskAttachmentResource.java` → base path `/api/tasks/{taskId}/attachments`
- `TaskCommentResource.java` → base path `/api/tasks/{taskId}/comments`
- `TaskDependencyResource.java` → base path `/api/tasks/{taskId}/dependencies`
- `TaskLabelResource.java` → base path `/api/tasks/{taskId}/labels`
- `TaskResource.java` → base path `/api/tasks`
- `TeamResource.java` → base path `/api/teams`
- `UserResource.java` → base path `/api/users`

### 3.2 CDI / Quarkus bean scopes to replace
- `@ApplicationScoped` is used on repositories, services, `ApiMapper`, and `StartupSeedData`.
- `@Inject` is used in `StartupSeedData` and selected tests.
- Constructor injection is not yet standardized.

### 3.3 Panache repositories to replace
- `AttachmentRepository.java` currently implements `PanacheRepository<...>`
- `CommentRepository.java` currently implements `PanacheRepository<...>`
- `LabelRepository.java` currently implements `PanacheRepository<...>`
- `ProjectDetailsRepository.java` currently implements `PanacheRepository<...>`
- `ProjectRepository.java` currently implements `PanacheRepository<...>`
- `TaskDependencyRepository.java` currently implements `PanacheRepository<...>`
- `TaskRepository.java` currently implements `PanacheRepository<...>`
- `TeamRepository.java` currently implements `PanacheRepository<...>`
- `UserProfileRepository.java` currently implements `PanacheRepository<...>`
- `UserRepository.java` currently implements `PanacheRepository<...>`

### 3.4 Quarkus startup and error handling to replace
- `bootstrap/StartupSeedData.java` observes `StartupEvent` and uses CDI observer startup semantics.
- `api/error/GlobalExceptionMapper.java` implements JAX-RS `ExceptionMapper<Throwable>`.
- Multiple resources return JAX-RS `Response` for create/delete/assign/remove operations.

### 3.5 Quarkus tests to migrate
- `src/test/java/info/isaksson/erland/sampletracker/api/BaselineApiTest.java` uses @QuarkusTest
- `src/test/java/info/isaksson/erland/sampletracker/api/FocusedQueryApiTest.java` uses @QuarkusTest
- `src/test/java/info/isaksson/erland/sampletracker/api/HealthResourceTest.java` uses @QuarkusTest
- `src/test/java/info/isaksson/erland/sampletracker/api/RichRelationshipApiTest.java` uses @QuarkusTest
- `src/test/java/info/isaksson/erland/sampletracker/api/ValidationBehaviorApiTest.java` uses @QuarkusTest
- `src/test/java/info/isaksson/erland/sampletracker/bootstrap/SeedDataEnabledTest.java` uses @QuarkusTest, @TestProfile
- `src/test/java/info/isaksson/erland/sampletracker/bootstrap/SeedDataTestProfile.java`
- `src/test/java/info/isaksson/erland/sampletracker/domain/DomainMappingTest.java` uses @QuarkusTest, @Inject
- `src/test/java/info/isaksson/erland/sampletracker/domain/RichRelationshipDomainTest.java`
- `src/test/java/info/isaksson/erland/sampletracker/persistence/FlywayMigrationTest.java` uses @QuarkusTest, @Inject

## 4. REST endpoint inventory to preserve
The frontend and smoke tests assume these routes remain stable.
### `HealthResource.java`
- `GET /api/health` → method `health` returns `Map<String, Object>`

### `LabelResource.java`
- `GET /api/labels` → method `list` returns `List<LabelResponse>`
- `POST /api/labels` → method `create` returns `Response` (returns JAX-RS `Response` today; validated request body)

### `ProjectResource.java`
- `GET /api/projects` → method `list` returns `List<ProjectResponse>`
- `GET /api/projects/{id}` → method `get` returns `ProjectResponse` (uses path params)
- `POST /api/projects` → method `create` returns `Response` (returns JAX-RS `Response` today; validated request body)
- `PUT /api/projects/{id}` → method `update` returns `ProjectResponse` (validated request body; uses path params)

### `TaskAttachmentResource.java`
- `GET /api/tasks/{taskId}/attachments` → method `list` returns `List<AttachmentResponse>` (uses path params)
- `POST /api/tasks/{taskId}/attachments` → method `create` returns `Response` (returns JAX-RS `Response` today; validated request body; uses path params)

### `TaskCommentResource.java`
- `GET /api/tasks/{taskId}/comments` → method `list` returns `List<CommentResponse>` (uses path params)
- `POST /api/tasks/{taskId}/comments` → method `create` returns `Response` (returns JAX-RS `Response` today; validated request body; uses path params)

### `TaskDependencyResource.java`
- `GET /api/tasks/{taskId}/dependencies` → method `list` returns `List<TaskDependencyResponse>` (uses path params)
- `POST /api/tasks/{taskId}/dependencies` → method `create` returns `Response` (returns JAX-RS `Response` today; validated request body; uses path params)
- `DELETE /api/tasks/{taskId}/dependencies/{predecessorTaskId}` → method `remove` returns `Response` (returns JAX-RS `Response` today; uses path params)

### `TaskLabelResource.java`
- `GET /api/tasks/{taskId}/labels` → method `list` returns `List<LabelResponse>` (uses path params)
- `POST /api/tasks/{taskId}/labels/{labelId}` → method `assign` returns `Response` (returns JAX-RS `Response` today; uses path params)
- `DELETE /api/tasks/{taskId}/labels/{labelId}` → method `remove` returns `Response` (returns JAX-RS `Response` today; uses path params)

### `TaskResource.java`
- `GET /api/tasks` → method `list` returns `List<TaskResponse>` (uses query params)
- `GET /api/tasks/{id}` → method `get` returns `TaskResponse` (uses path params)
- `POST /api/tasks` → method `create` returns `Response` (returns JAX-RS `Response` today; validated request body)
- `PUT /api/tasks/{id}` → method `update` returns `TaskResponse` (validated request body; uses path params)

### `TeamResource.java`
- `GET /api/teams` → method `list` returns `List<TeamResponse>`
- `GET /api/teams/{id}` → method `get` returns `TeamResponse` (uses path params)
- `POST /api/teams` → method `create` returns `Response` (returns JAX-RS `Response` today; validated request body)
- `PUT /api/teams/{id}` → method `update` returns `TeamResponse` (validated request body; uses path params)

### `UserResource.java`
- `GET /api/users` → method `list` returns `List<UserResponse>`
- `GET /api/users/{id}` → method `get` returns `UserResponse` (uses path params)
- `POST /api/users` → method `create` returns `Response` (returns JAX-RS `Response` today; validated request body)
- `PUT /api/users/{id}` → method `update` returns `UserResponse` (validated request body; uses path params)

### Compatibility notes
- `/api/*` route structure should remain unchanged for Angular parity.
- `/q/health` is referenced in README, Docker/demo instructions, and smoke checks; decide whether to preserve that exact path or migrate docs and health checks together.
- `/api/health` is an application-level health endpoint and is simpler to preserve exactly under Spring.
## 5. Configuration and runtime baseline
Current `backend/src/main/resources/application.properties` defines:
- HTTP port: `quarkus.http.port=${QUARKUS_HTTP_PORT:8080}`
- Host bind: `quarkus.http.host=0.0.0.0`
- Datasource URL built from `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`
- Flyway migrate-at-start enabled
- Hibernate database generation validate
- SQL logging enabled except in `%prod`
- Test profile uses in-memory H2 with PostgreSQL compatibility mode
- Seed toggle: `sampletracker.seed.enabled=true`, disabled for tests
### Compatibility notes
- Preserve DB environment variable names if possible to avoid Docker Compose churn.
- Preserve seed toggle property name if practical, even if Spring property binding changes internally.
- Decide early whether to keep port env var name `QUARKUS_HTTP_PORT` for compatibility or switch to a neutral `SERVER_PORT`/`PORT` and update Docker/docs.
## 6. Docker and packaging baseline
Current `backend/Dockerfile` assumes:
- Maven build image: `maven:3.9.9-eclipse-temurin-21`
- Runtime image: `eclipse-temurin:21-jre`
- Build output: `target/quarkus-app/`
- Entrypoint: `java -jar quarkus-run.jar`
### Compatibility notes
- Spring migration must replace the `quarkus-app` directory assumption with a Spring Boot JAR.
- Compose/runtime docs need synchronized updates once the packaging format changes.
## 7. Frontend integration baseline
Angular frontend expectations found in `frontend-angular` and root docs:
- Runtime config defaults API base URL to `/api` in `public/runtime-config.js`.
- API service reads `API_BASE_URL` from runtime config.
- Nginx config proxies `/api/` to the backend.
- README smoke checks call:
  - `http://localhost:8081/q/health`
  - `http://localhost:8081/api/teams`
  - `http://localhost:8081/api/users`
  - `http://localhost:8081/api/projects`
  - `http://localhost:8081/api/tasks`
  - `http://localhost:8081/api/labels`
### Compatibility notes
- Preserving `/api` routes avoids Angular code changes.
- A change to health endpoint path is acceptable only if Docker health checks, README, and smoke checklist are updated together.
## 8. Test baseline
Current backend test suite includes:
- `src/test/java/info/isaksson/erland/sampletracker/api/BaselineApiTest.java`
- `src/test/java/info/isaksson/erland/sampletracker/api/FocusedQueryApiTest.java`
- `src/test/java/info/isaksson/erland/sampletracker/api/HealthResourceTest.java`
- `src/test/java/info/isaksson/erland/sampletracker/api/RichRelationshipApiTest.java`
- `src/test/java/info/isaksson/erland/sampletracker/api/ValidationBehaviorApiTest.java`
- `src/test/java/info/isaksson/erland/sampletracker/bootstrap/SeedDataEnabledTest.java`
- `src/test/java/info/isaksson/erland/sampletracker/bootstrap/SeedDataTestProfile.java`
- `src/test/java/info/isaksson/erland/sampletracker/domain/DomainMappingTest.java`
- `src/test/java/info/isaksson/erland/sampletracker/domain/RichRelationshipDomainTest.java`
- `src/test/java/info/isaksson/erland/sampletracker/persistence/FlywayMigrationTest.java`

### What this means for migration
- API behavior is currently exercised mostly through Quarkus integration tests and RestAssured.
- Seed behavior has dedicated tests and a Quarkus test profile.
- Flyway migration has a dedicated persistence test.
- These tests should be treated as the minimum parity safety net when rebuilding on Spring Boot.
## 9. Business/domain preservation baseline
The migration should not redesign the core domain model. Preserve these packages and responsibilities unless a framework conversion requires a tactical change:
- `domain/` JPA entities and enums
- `service/` business rules and orchestration
- `api/dto/` request/response contracts
- `api/mapper/ApiMapper` DTO mapping responsibilities
- `db/migration/` SQL migrations as schema source of truth
## 10. Baseline migration checklist
The Spring implementation should preserve or intentionally account for:
- same `/api` resource paths
- same main CRUD and collaboration flows
- same request/response DTO shapes where practical
- same DB schema and Flyway migrations
- same seed on/off behavior
- same Docker Compose DB wiring
- same frontend runtime API base URL assumptions
- same or consciously updated health-check behavior
## 11. Known migration hotspots identified from the baseline
1. **Repositories** — every repository is Panache-based, so the repository layer is a full migration surface.
2. **Resources returning `Response`** — create/delete/collaboration endpoints need explicit Spring response handling.
3. **Global exception handling** — current JAX-RS `ExceptionMapper` behavior must be recreated with `@RestControllerAdvice`.
4. **Startup seed logic** — current CDI observer startup hook must be replaced with a Spring startup mechanism.
5. **Test infrastructure** — current suite is tightly coupled to `@QuarkusTest`.
6. **Health path** — `/q/health` is documented externally, so this path is not an internal-only detail.
## 12. Verification status for this baseline
- Static source inspection completed.
- Build/test execution was **not** run in this environment because Maven is not installed in the container.
- Before starting Step 2, run locally and capture the current baseline results:
```bash
cd backend
mvn test
```
Also keep a quick smoke record from the full stack:
```bash
docker compose up --build
```
Verify:
- frontend loads
- `/q/health` responds
- `/api/teams`, `/api/users`, `/api/projects`, `/api/tasks`, `/api/labels` respond
