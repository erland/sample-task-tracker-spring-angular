# Development Plan — Sample Architecture Browser Test Project

## 1. Purpose

This development plan describes how to implement a compact full-stack sample system for testing an architecture browser application. The target system is a **Team Project Tracker** with an Angular frontend, a Spring Boot backend, PostgreSQL persistence, Flyway migrations, Spring MVC REST APIs, and Docker packaging.

The plan is optimized for iterative implementation, local verification, and clear architectural structure so that the resulting codebase becomes useful both as a working sample and as an input for architecture/code-structure browsing.

---

## 2. Scope Summary

The system will support:

- teams
- users and user profiles
- projects and project details
- tasks
- comments
- labels
- attachments (metadata only)
- task dependencies
- Angular-based browsing and editing flows
- Spring Boot REST APIs
- JPA/Hibernate persistence
- Flyway-based schema evolution
- PostgreSQL runtime
- Docker Compose orchestration

Out of scope:

- real authentication/authorization
- binary file storage
- notifications
- advanced search
- analytics/reporting beyond simple lists and detail views
- multi-tenancy
- offline support

---

## 3. Technology Choices

### 3.1 Backend

- **Java 21**
- **Spring Boot**
- **JAX-RS** for REST resources
- **Hibernate ORM / JPA** for persistence
- **Flyway** for database migrations
- **PostgreSQL** as relational database
- **Maven** as build tool

### 3.2 Frontend

- **Angular**
- **TypeScript**
- **Angular CLI** as frontend build tool
- Standard browser `fetch` or a small API wrapper for backend calls

### 3.3 Packaging / Runtime

- **Docker** for container images
- **Docker Compose** for local orchestration
- **Nginx** for serving the built frontend

### 3.4 Testing

- **JUnit** for backend unit/integration tests
- **Vitest / Angular testing utilities** for focused frontend tests
- Basic API smoke checks via curl or equivalent local commands

---

## 4. Key Choice Rationale

### Spring Boot
Spring Boot is a good fit because it provides a mainstream Java backend stack with strong support for Spring MVC, Hibernate ORM, Flyway integration, container-friendly packaging, and efficient local development.

### PostgreSQL
PostgreSQL is a strong default relational database for demonstrating JPA mapping, joins, foreign keys, many-to-many tables, and migration-driven schema setup.

### Angular + TypeScript
Angular with TypeScript gives a clear and modern frontend structure, produces a sufficiently interesting component and API-client graph, and is easy to package into Docker.

### Flyway
Flyway ensures that the schema is explicit, versioned, reproducible, and useful for both local startup and architectural inspection.

### Docker Compose
Docker Compose keeps local startup simple and makes runtime/deployment relationships very visible for testing architecture browsing.

---

## 5. Assumptions

- The primary goal is to create a structurally rich but still compact sample.
- A monorepo containing `backend/`, `frontend-angular/`, and deployment files is acceptable.
- Authentication may be omitted or stubbed.
- Attachments only need metadata, not binary upload/download handling.
- Seed data should be included so the application is immediately demonstrable.
- The project should be easy to run entirely on a local machine with Docker Compose.

---

## 6. Recommended Repository Structure

```text
sample-architecture-browser-project/
  README.md
  docker-compose.yml
  .env
  backend/
    pom.xml
    src/main/java/... 
    src/main/resources/
      application.properties
      db/migration/
    src/test/java/...
    Dockerfile
  frontend-angular/
    package.json
    vite.config.ts
    tsconfig.json
    src/
      api/
      components/
      pages/
      hooks/
      types/
    public/
    Dockerfile
```

### Backend structure

```text
backend/src/main/java/.../
  api/
  service/
  repository/
  domain/
  dto/
  mapper/
```

### Frontend structure

```text
frontend-angular/src/
  api/
  components/
    teams/
    users/
    projects/
    tasks/
  pages/
  hooks/
  types/
  app/
```

---

## 7. Domain Model to Implement

### Core entities

- Team
- User
- UserProfile
- Project
- ProjectDetails
- Task
- Comment
- Label
- Attachment
- TaskDependency

### Required relationship coverage

- one-to-one: User → UserProfile
- one-to-one: Project → ProjectDetails
- one-to-many: Team → Users
- one-to-many: Team → Projects
- many-to-many: Project ↔ Users (members)
- one-to-many: Project → Tasks
- many-to-one: Task → User (assignee, optional)
- one-to-many: Task → Comments
- many-to-many: Task ↔ Labels
- one-to-many: Task → Attachments
- explicit directional dependency: TaskDependency between Task and Task

---

## 8. Implementation Strategy

The implementation should proceed in vertical, verifiable increments:

1. establish project skeleton and runtime
2. implement database baseline and core entities
3. add REST API and service layer for core features
4. add frontend browsing flows
5. add richer relationships and editing features
6. package and seed the application for repeatable demo use
7. perform cleanup and cross-cutting verification

Each step should leave the project in a runnable state.

---

## 9. Step-by-Step Development Plan

## Step 1 — Establish repository and runtime skeleton

### Goal
Create the monorepo structure and ensure the frontend, backend, and database can be started in a predictable local setup.

### Work
- create root repository layout
- initialize Spring Boot backend project
- initialize React + TypeScript frontend project with Vite
- add Dockerfiles for backend and frontend
- add initial `docker-compose.yml`
- add root `README.md`
- configure backend to connect to PostgreSQL via environment variables
- configure frontend API base URL handling

### Deliverables
- repository structure in place
- backend app boots locally
- frontend app boots locally
- Docker Compose starts postgres, backend, and frontend containers
- README with run instructions

### Verification Commands
```bash
cd backend && ./mvnw test
cd frontend && npm install && npm run build
cd .. && docker compose up --build
```

### Expected Outcome
A developer can clone the repository and start the full system skeleton locally, even though business functionality is still minimal.

---

## Step 2 — Establish backend domain baseline

### Goal
Define the initial domain model and JPA mappings for the core business concepts.

### Work
- create JPA entities for Team, User, UserProfile, Project, ProjectDetails, Task
- add enums for status/priority values where needed
- define IDs, required fields, validation annotations where appropriate
- implement the one-to-one, one-to-many, and many-to-one relationships for the baseline entities
- add repositories
- ensure entity mappings are coherent and build correctly

### Deliverables
- core domain entities
- repository layer for core entities
- consistent package organization

### Verification Commands
```bash
cd backend && ./mvnw test
cd backend && ./mvnw spring-boot:run
```

### Expected Outcome
The backend contains a meaningful domain model with a clear structure and compilable relationship mappings.

---

## Step 3 — Add Flyway baseline migration

### Goal
Make database creation explicit, versioned, and reproducible.

### Work
- configure Flyway in Spring Boot
- add `V1__initial_schema.sql`
- create tables for Team, User, UserProfile, Project, ProjectDetails, Task
- add foreign keys, unique constraints, and indexes
- ensure startup applies the migration cleanly

### Deliverables
- Flyway configuration
- initial migration script
- repeatable database bootstrap

### Verification Commands
```bash
docker compose down -v
docker compose up --build
```

### Expected Outcome
A fresh database is created from Flyway migrations without relying on implicit schema generation.

---

## Step 4 — Implement baseline REST API for teams, users, projects, and tasks

### Goal
Expose the main application capabilities through Spring MVC controllers backed by service logic.

### Work
- define DTOs for requests/responses
- create mappers between entities and DTOs
- implement service layer for core create/read/update operations
- create Spring MVC controllers for:
  - teams
  - users
  - projects
  - tasks
- implement error handling for not-found and validation failures

### Deliverables
- resource layer
- service layer
- DTOs and mapping logic
- baseline REST endpoints

### Verification Commands
```bash
cd backend && ./mvnw test
curl http://localhost:8080/api/projects
curl http://localhost:8080/api/tasks
```

### Expected Outcome
The backend exposes the central domain through a clean REST API suitable for frontend consumption.

---

## Step 5 — Add seed data for meaningful startup state

### Goal
Make the application immediately useful after first startup.

### Work
- add initial teams
- add users and profiles
- add projects and project details
- add tasks distributed across projects
- ensure relationships are populated consistently
- choose seed data values that make browsing intuitive

### Deliverables
- seed data script or startup seeding logic
- demonstrable initial dataset

### Verification Commands
```bash
docker compose down -v
docker compose up --build
curl http://localhost:8080/api/projects
curl http://localhost:8080/api/users
```

### Expected Outcome
The frontend and backend can be demonstrated without manual data entry.

---

## Step 6 — Implement frontend shell and navigation

### Goal
Create the core React application structure and navigation model.

### Work
- add application layout
- add route structure for dashboard, teams, users, projects, tasks
- create a shared API client layer
- define frontend domain types matching API responses
- add loading and error handling patterns

### Deliverables
- React app shell
- route configuration
- reusable API access utilities

### Verification Commands
```bash
cd frontend && npm run dev
cd frontend && npm run build
```

### Expected Outcome
The frontend can navigate between major views and consume backend endpoints in a structured way.

---

## Step 7 — Implement baseline frontend views

### Goal
Support browsing of the major business entities.

### Work
- implement project list page
- implement project detail page
- implement task list/detail views
- implement user list/detail views
- implement team list/detail views
- show relationship data in each detail page

### Deliverables
- baseline pages for all major concepts
- reusable list/detail components

### Verification Commands
```bash
cd frontend && npm run build
```
Manual verification:
- open projects page
- open project detail
- navigate to tasks and users

### Expected Outcome
A user can browse the sample system and inspect relationships across entities.

---

## Step 8 — Extend persistence model with labels, comments, attachments, and dependencies

### Goal
Add the richer relationship patterns that make the sample especially valuable for architecture testing.

### Work
- add Label entity and Task ↔ Label many-to-many mapping
- add Comment entity with Task and User relationships
- add Attachment entity with Task and User relationships
- add TaskDependency entity for directional task links
- add corresponding repositories and domain validation logic
- add Flyway migration(s) for the new tables and join tables

### Deliverables
- richer domain model
- additional migration scripts
- expanded repository/service support

### Verification Commands
```bash
cd backend && ./mvnw test
docker compose down -v
docker compose up --build
```

### Expected Outcome
The persistence layer now demonstrates most important relational patterns required for architecture browsing.

---

## Step 9 — Extend backend API for comments, labels, attachments, and dependencies

### Goal
Make the richer relationships accessible through the REST API.

### Work
- add endpoints to list/create labels
- add endpoints to assign/remove labels on tasks
- add endpoints to add/list comments for a task
- add endpoints to register/list attachments on a task
- add endpoints to add/remove task dependencies
- add validation for duplicate labels, invalid task references, and self-dependency

### Deliverables
- expanded REST API coverage
- corresponding service methods and DTOs

### Verification Commands
```bash
cd backend && ./mvnw test
curl http://localhost:8080/api/labels
curl http://localhost:8080/api/tasks/1/comments
```

### Expected Outcome
The backend API fully supports the core domain scope defined in the functional specification.

---

## Step 10 — Extend frontend editing flows

### Goal
Allow the frontend to create and update the most important business data.

### Work
- add create/edit forms for teams, users, projects, and tasks
- add task assignment controls
- add label assignment/removal UI
- add comment creation UI
- add dependency creation/removal UI
- add attachment metadata registration UI
- display validation and error feedback clearly

### Deliverables
- editing forms
- relationship management UI
- reusable form components where helpful

### Verification Commands
```bash
cd frontend && npm run build
```
Manual verification:
- create a project
- create a task
- assign a user
- add comment
- add label
- add dependency

### Expected Outcome
The sample becomes interactive enough to demonstrate both browsing and basic editing scenarios.

---

## Step 11 — Harden validation and error behavior

### Goal
Ensure consistent and deterministic system behavior.

### Work
- enforce uniqueness constraints in backend logic and database schema
- standardize error response format
- prevent duplicate dependency links
- prevent invalid foreign key references at service level
- ensure frontend handles validation and not-found cases gracefully

### Deliverables
- consistent validation behavior
- more robust error handling
- improved frontend feedback

### Verification Commands
```bash
cd backend && ./mvnw test
cd frontend && npm run build
```

### Expected Outcome
The sample behaves predictably under both valid and invalid user actions.

---

## Step 12 — Add focused tests

### Goal
Provide enough automated verification to support iterative changes.

### Work
- backend tests for entity/service/API basics
- tests for relationship creation rules
- tests for dependency validation rules
- tests for Flyway startup correctness where practical
- selected frontend tests for page rendering and API-driven flows

### Deliverables
- backend automated tests
- frontend automated smoke tests

### Verification Commands
```bash
cd backend && ./mvnw test
cd frontend && npm test
```

### Expected Outcome
The project has a baseline safety net for future extension or refactoring.

---

## Step 13 — Finalize Docker packaging and demo readiness

### Goal
Ensure the entire system is easy to run and demonstrate from a clean environment.

### Work
- finalize backend and frontend Dockerfiles
- ensure Docker Compose wiring is stable
- verify environment variable handling
- ensure frontend points correctly to backend in container runtime
- verify startup order and health assumptions
- update README with local run/build instructions

### Deliverables
- stable Compose-based runtime
- documented startup flow
- demo-ready local environment

### Verification Commands
```bash
docker compose down -v
docker compose up --build
```
Manual verification:
- open frontend
- browse seeded data
- execute a small create/update flow

### Expected Outcome
A new user can start the full application locally with minimal setup and get a useful working sample.

---

## Step 14 — Cross-cutting cleanup and architecture-oriented polish

### Goal
Improve clarity, naming consistency, and architecture-browsing usefulness.

### Work
- review package/module naming
- remove dead code and placeholders that are no longer needed
- ensure domain naming is consistent across frontend, backend, and database
- confirm relationships are visible and explicit in code structure
- review DTO/entity separation
- review README for architecture overview

### Deliverables
- cleaned up codebase
- consistent naming
- improved architectural readability

### Verification Commands
```bash
cd backend && ./mvnw test
cd frontend && npm run build
docker compose up --build
```

### Expected Outcome
The sample is not only functional, but also structurally clean and well suited for use in an architecture browser.

---

## 10. Suggested Milestone Grouping

### Milestone A — Foundation
Includes Steps 1–4.

Outcome:
- runnable skeleton
- core entities
- Flyway baseline
- initial REST API

### Milestone B — Demonstrable Baseline
Includes Steps 5–7.

Outcome:
- seeded data
- frontend shell
- basic browse flows

### Milestone C — Relationship-Rich Sample
Includes Steps 8–10.

Outcome:
- comments, labels, attachments, dependencies
- richer frontend interactions

### Milestone D — Stabilization
Includes Steps 11–14.

Outcome:
- validation
- tests
- packaging polish
- architecture-oriented cleanup

---

## 11. Recommended Delivery Sequence for LLM-Assisted Development

For iterative collaboration, the safest sequence is:

1. Step 1
2. Step 2
3. Step 3
4. Step 4
5. Step 5
6. Step 6
7. Step 7
8. Step 8
9. Step 9
10. Step 10
11. Steps 11–12
12. Steps 13–14

This sequence minimizes later refactoring because:
- domain and schema are established early
- API contracts exist before most frontend work
- richer relationships are added after the browse baseline is working
- final cleanup happens after behavior is stable

---

## 12. Verification Matrix

| Area | Verification |
|---|---|
| Backend compile/test | `cd backend && ./mvnw test` |
| Frontend compile/build | `cd frontend && npm run build` |
| Frontend local dev | `cd frontend && npm run dev` |
| Full runtime | `docker compose up --build` |
| Fresh database bootstrap | `docker compose down -v && docker compose up --build` |
| API smoke check | `curl http://localhost:8080/api/projects` |
| End-to-end demo check | Open frontend and navigate through projects, tasks, users |

---

## 13. Expected Final Outcome

When complete, the system should provide:

- a compact but realistic full-stack application
- a clear backend architecture with resources, services, repositories, and entities
- a rich JPA model with multiple relationship patterns
- explicit Flyway-based schema creation and evolution
- a Angular frontend with navigable list/detail/edit flows
- a simple Docker-based local runtime
- a useful sample for testing architecture browsing across code, persistence, APIs, and deployment structure

---

## 14. Summary

The recommended implementation path is to build a **Team Project Tracker** sample in a monorepo with:

- Spring Boot backend
- PostgreSQL database
- Flyway migrations
- JAX-RS REST APIs
- Angular frontend
- Docker Compose runtime

The plan is intentionally structured to produce a useful result early, then incrementally expand the richness of relationships and UI behavior. That makes it well suited both for ordinary development and for LLM-assisted step-by-step implementation.
