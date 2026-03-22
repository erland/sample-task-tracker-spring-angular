# Spring migration step 9 — Global error handling

## Goal

Replace the remaining Quarkus/JAX-RS exception mapping with Spring-native global error handling while preserving the frontend-facing error payload shape:

```json
{
  "code": "...",
  "message": "...",
  "details": []
}
```

## What changed

- Removed the JAX-RS `ExceptionMapper` implementation.
- Added `GlobalExceptionHandler` using `@RestControllerAdvice`.
- Added Spring handlers for:
  - `ApiNotFoundException` → `404 NOT_FOUND`
  - `ApiConflictException` → `409 CONFLICT`
  - `ApiBadRequestException` → `400 BAD_REQUEST`
  - `ConstraintViolationException` → `400 VALIDATION_ERROR`
  - `MethodArgumentNotValidException` → `400 VALIDATION_ERROR`
  - `MissingServletRequestParameterException` → `400 BAD_REQUEST`
  - `MethodArgumentTypeMismatchException` → `400 BAD_REQUEST`
  - fallback `Exception` → `500 INTERNAL_ERROR`

## Why this shape

This keeps the Angular client contract stable while moving the implementation to Spring MVC conventions.

## Verification to run locally

```bash
cd backend
mvn test
```

Then manually verify examples such as:

```bash
curl -i http://localhost:8080/api/tasks/0
curl -i http://localhost:8080/api/tasks?projectId=-1
curl -i -X POST http://localhost:8080/api/teams \
  -H 'Content-Type: application/json' \
  -d '{}'
```

## Expected behavior

- Custom business exceptions return structured JSON error payloads.
- Bean-validation failures on request bodies, path variables, and query parameters return structured JSON errors.
- Unexpected exceptions return a generic `INTERNAL_ERROR` payload without leaking server internals.
