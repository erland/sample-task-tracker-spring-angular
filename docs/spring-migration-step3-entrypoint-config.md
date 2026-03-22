# Step 3 — Spring Boot application entry point and core configuration

## What changed

This step introduces the first real Spring runtime artifacts while keeping the rest of the backend source tree intact for later migration steps.

### Added

- `backend/src/main/java/info/isaksson/erland/sampletracker/SampleTrackerApplication.java`

### Updated

- `backend/src/main/resources/application.properties`

## Spring Boot entry point

A new `@SpringBootApplication` main class now exists at the root backend package:

- `info.isaksson.erland.sampletracker.SampleTrackerApplication`

This becomes the replacement for Quarkus runtime bootstrap once the remaining source migration steps are completed.

## Configuration translation

The backend runtime properties have been translated from Quarkus-oriented keys to Spring Boot keys.

### Runtime settings now represented in Spring form

- HTTP port via `server.port`
- bind address via `server.address`
- datasource URL/username/password via `spring.datasource.*`
- Hibernate schema validation via `spring.jpa.hibernate.ddl-auto=validate`
- Flyway activation and migration location via `spring.flyway.*`
- SQL logging via `spring.jpa.show-sql`

## Compatibility choices preserved

### Port compatibility

`server.port` resolves from:

1. `SERVER_PORT`
2. fallback `QUARKUS_HTTP_PORT`
3. fallback `8080`

This reduces Docker/dev churn while later steps are still in progress.

### Health endpoint compatibility

Actuator health is configured under:

- `/q/health`

using:

- `management.endpoints.web.base-path=/q`
- exposed `health` endpoint

This keeps the Quarkus-style health path available for Docker/readme compatibility while the custom `/api/health` resource still exists and is migrated later.

### Seed flag compatibility

The seed toggle now resolves primarily from the Spring-style environment variable:

- `SAMPLETRACKER_SEED_ENABLED`

with fallback support for the existing property name:

- `sampletracker.seed.enabled`

## Profile translation

The old `%test` and `%prod` sections have been replaced with Spring profile documents:

- `spring.config.activate.on-profile=test`
- `spring.config.activate.on-profile=prod`

### Test profile behavior

The `test` profile now uses:

- H2 in PostgreSQL compatibility mode
- Flyway enabled
- seed data disabled
- SQL logging disabled

## What is still intentionally unfinished

This step does **not** yet make the backend fully runnable because later migration work is still pending:

- JAX-RS resources still need conversion to Spring MVC controllers
- CDI injection still needs conversion to Spring constructor injection
- Panache repositories still need replacement with Spring Data JPA repositories
- Quarkus-specific test infrastructure still remains in test sources

## Expected state after this step

The project now has:

- a valid Spring Boot application entry point
- Spring-native application configuration
- profile-aware Spring property documents
- preserved compatibility for the expected backend port and `/q/health` route

The backend is now ready for Step 4 and Step 5 infrastructure migration work.
