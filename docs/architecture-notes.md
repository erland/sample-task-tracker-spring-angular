# Architecture Notes

This project is intentionally small, but it is structured to make architectural relationships easy to inspect.

## Backend layers

- `api/`
  - JAX-RS resources, request/response DTOs, error mapping
  - external contract for the frontend
- `service/`
  - application rules, orchestration, validation support
  - keeps persistence and HTTP concerns separated
- `repository/`
  - Panache repositories for aggregate lookup and persistence access
- `domain/`
  - JPA entities and relationship rules
- `bootstrap/`
  - startup seed data only

## Frontend layers

- `api/`
  - HTTP client and typed API access
- `app/`
  - top-level routing and shell behavior
- `features/`
  - feature-oriented pages and editing flows
- `components/`
  - reusable presentational building blocks
- `types/`
  - shared API-facing TypeScript models

## Intentional boundaries

- Backend resources map entities to DTOs through `ApiMapper` instead of exposing JPA entities directly.
- Backend validation remains in the service layer so HTTP resources stay thin.
- Frontend pages call the API client rather than constructing fetch requests inline.
- Feature pages own page-specific behavior, while shared status/loading/form helpers stay reusable.

## Demo-oriented choices

- Seed data is enabled in normal runtime so the app is useful immediately.
- Test profiles isolate seed behavior from normal API tests.
- Docker defaults are optimized for local demonstration, not production hardening.

## Known simplifications

- Authentication and authorization are intentionally omitted.
- Attachments only model metadata, not binary file storage.
- The project favors clarity of relationships over deep business workflows.
