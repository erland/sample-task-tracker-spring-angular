# Spring migration Step 8 — validation and request binding behavior

## What changed

This step tightens Spring-side request validation without changing the API surface.

### Request DTO validation updates

The request DTOs now validate identifier references more explicitly:

- `UserRequest.teamId` must be positive
- `ProjectRequest.teamId` must be positive
- `ProjectRequest.memberIds` now validates each member id as non-null and positive
- `TaskRequest.projectId` must be positive
- `TaskRequest.assigneeId` must be positive when present
- `CommentRequest.authorId` must be positive
- `AttachmentRequest.uploadedById` must be positive
- `TaskDependencyRequest.predecessorTaskId` must be positive

### Controller request binding updates

Spring MVC controllers now opt into method parameter validation via `@Validated`.

This allows invalid bound values on path variables and query parameters to fail early, for example:

- negative or zero ids in `/{id}` routes
- invalid `taskId`, `labelId`, and `predecessorTaskId` path variables
- invalid `projectId` query parameter on task list endpoint

### What stayed the same

- request body validation still uses Jakarta Bean Validation with `@Valid`
- nested validation for `ProjectDetailsDto` and `UserProfileDto` remains in place
- business-rule validation in services is still preserved

## Why this step is separate from Step 9

This step focuses on request binding and declarative validation only.

Global Spring-native error shaping for validation failures is deferred to Step 9, where the current JAX-RS exception mapper will be replaced with `@RestControllerAdvice`.

## Local verification

Run these locally after applying the patch:

```bash
cd backend
mvn test -Dtest='*Validation*'
```

Then manually verify examples such as:

- `POST /api/users` with `teamId: 0`
- `POST /api/tasks` with `projectId: -1`
- `GET /api/tasks?projectId=-5`
- `GET /api/teams/0`
- `POST /api/projects` with `memberIds: [1, null]`
