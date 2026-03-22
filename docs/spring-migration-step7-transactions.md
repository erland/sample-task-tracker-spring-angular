# Spring migration step 7 — Stabilize transactions and entity persistence behavior

## Goal

Make service-layer reads and writes behave predictably under Spring transaction management, and reduce the risk of lazy-loading failures after the move away from Quarkus/Panache.

## What changed

### 1. Switched service transactions to Spring transaction semantics

Updated service classes to use `org.springframework.transaction.annotation.Transactional` so Spring can control read/write transaction boundaries consistently.

Applied:

- `@Transactional(readOnly = true)` to read flows
- `@Transactional` to create/update/mutation flows

Updated services:

- `TeamService`
- `UserService`
- `ProjectService`
- `TaskService`
- `TaskCollaborationService`
- `LabelService`

### 2. Added explicit read-side fetch plans in repositories

To avoid relying on implicit lazy loading after service methods return, repository methods now provide fetch plans tailored to the API mapping paths.

Added repository methods such as:

- `findAllBy()` / `findDetailedById(...)` on `TeamRepository`
- `findAllBy()` / `findDetailedById(...)` on `UserRepository`
- `findAllBy()` / `findDetailedById(...)` on `ProjectRepository`
- `findAllBy()` / `findByProjectId(...)` / `findDetailedById(...)` on `TaskRepository`
- `findAllBy()` on `LabelRepository`

These methods use `@EntityGraph(...)` to load the associations required by the current controllers and `ApiMapper`.

### 3. Adjusted services to use detailed reads where API mapping needs initialized associations

Examples:

- team reads now load `users` and `projects`
- user reads now load `team`, `profile`, `memberProjects`, and `assignedTasks`
- project reads now load `team`, `details`, `members`, `tasks`, and `tasks.assignee`
- task detail reads now load `project`, `project.team`, `project.members`, `assignee`, labels, comments, attachments, and dependencies

### 4. Returned fully-initialized entities after write operations

Create/update methods now save first and then re-read the entity through the detailed fetch path when the API response needs associations that are commonly mapped immediately after the service call.

This keeps controller behavior stable without pushing transaction assumptions into the web layer.

### 5. Fixed service/repository naming drift uncovered during the persistence migration

Normalized read method names used by the controllers and services, including:

- `listAll()` on team/user/project/label services
- `findByNameIgnoreCase(...)` on `TeamRepository`

## Why this step matters

After the Spring move, controller methods map entities to DTOs immediately after service calls. Without explicit fetch plans and stable transaction boundaries, that can cause issues such as:

- `LazyInitializationException`
- partially initialized response data
- write methods returning entities whose associations are not safe to map
- inconsistent behavior between list and detail endpoints

This step reduces those risks before moving on to validation, exception handling, and test migration.

## Remaining limits

- This step does not yet migrate Quarkus-specific startup hooks in `StartupSeedData`; that remains Step 10.
- This step does not yet replace Quarkus-style exception mapping; that remains Step 9.
- Full behavioral verification still depends on local test execution once Maven is available in the target environment.

## Suggested local verification

```bash
cd backend
mvn test -Dtest='*Service*'
mvn test -Dtest='*Controller*'
```

Then manually verify:

- team list/detail
- user list/detail
- project list/detail
- task list/detail
- task labels/comments/attachments/dependencies list and mutation flows
