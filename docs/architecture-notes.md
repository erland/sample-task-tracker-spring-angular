# Architecture Notes

This project is intentionally small, but it is structured to make architectural relationships easy to inspect.

## Backend layers

- `api/`
  - Spring MVC controllers, request/response DTOs, and global error handling
  - external contract for the frontend
- `service/`
  - application rules, orchestration, and validation support
  - keeps persistence and HTTP concerns separated
- `repository/`
  - Spring Data JPA repositories for aggregate lookup and persistence access
- `domain/`
  - JPA entities and relationship rules
- `bootstrap/`
  - startup seed data only

## Frontend layers

- `core/`
  - shell, layout, navigation, API client, and shared models
- `features/`
  - feature-oriented pages and editing flows
- `shared/`
  - reusable presentational and form building blocks

## Intentional boundaries

- Backend controllers map entities to DTOs through `ApiMapper` instead of exposing JPA entities directly.
- Backend validation remains in the service layer so HTTP controllers stay thin.
- Frontend features call the API client rather than constructing requests inline.
- Feature pages own page-specific behavior, while shared status/loading/form helpers stay reusable.

## Demo-oriented choices

- Seed data is enabled in normal runtime so the app is useful immediately.
- Test profiles isolate seed behavior from normal API tests.
- Docker defaults are optimized for local demonstration, not production hardening.

## Known simplifications

- Authentication and authorization are intentionally omitted.
- Attachments only model metadata, not binary file storage.
- The project favors clarity of relationships over deep business workflows.
