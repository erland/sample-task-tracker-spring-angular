# Spring Migration Step 5 — Convert JAX-RS resources into Spring MVC controllers

## What changed

The HTTP resource layer was migrated from JAX-RS resources to Spring MVC controllers.

### Renamed classes

- `HealthResource` → `HealthController`
- `TeamResource` → `TeamController`
- `UserResource` → `UserController`
- `ProjectResource` → `ProjectController`
- `TaskResource` → `TaskController`
- `LabelResource` → `LabelController`
- `TaskCommentResource` → `TaskCommentController`
- `TaskAttachmentResource` → `TaskAttachmentController`
- `TaskDependencyResource` → `TaskDependencyController`
- `TaskLabelResource` → `TaskLabelController`

## Annotation migration

The controllers now use Spring MVC annotations instead of JAX-RS:

- `@Path` → `@RequestMapping`
- `@GET` → `@GetMapping`
- `@POST` → `@PostMapping`
- `@PUT` → `@PutMapping`
- `@DELETE` → `@DeleteMapping`
- `@PathParam` → `@PathVariable`
- `@QueryParam` → `@RequestParam`
- request DTO binding now uses `@RequestBody`
- controller stereotype is now `@RestController`

## Response handling changes

JAX-RS `Response` usage in controllers was replaced with Spring response handling:

- create endpoints now return `ResponseEntity.created(...).body(...)`
- delete endpoints now return `ResponseEntity.noContent().build()`
- simple success endpoints return DTOs directly

## Compatibility goals preserved

This step intentionally preserved:

- existing `/api/...` endpoint paths
- existing request DTO types
- existing response DTO types
- existing created-resource `Location` header behavior where used
- thin-controller structure with business logic still delegated to services

## Intentionally not done in this step

The following are still pending for later migration steps:

- Panache repository migration
- Quarkus exception mapping migration
- Quarkus startup hook migration
- Spring test migration
- full parity verification

## Expected temporary compile caveat

Main HTTP resources are now Spring MVC based, but the backend may still fail to compile until later steps are completed because other Quarkus/JAX-RS specific classes remain, especially in error handling and test infrastructure.
