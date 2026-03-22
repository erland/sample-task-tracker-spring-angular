# Spring Migration Step 11 — Rebuild tests on Spring Boot testing foundations

## What this step changes

This step replaces the remaining Quarkus test infrastructure with Spring Boot test infrastructure while preserving the intent of the existing safety net.

## Implemented changes

- Replaced `@QuarkusTest` usage with Spring Boot integration testing.
- Replaced Quarkus test profile usage with Spring Boot test properties on the seeded integration test.
- Replaced `jakarta.inject.Inject` in tests with Spring `@Autowired`.
- Added test support base classes for API integration tests using:
  - `@SpringBootTest(webEnvironment = RANDOM_PORT)` on concrete test classes
  - `@LocalServerPort` for random-port HTTP testing
  - Rest Assured setup/reset per test method
- Preserved the current test mix:
  - API integration tests
  - seed/bootstrap verification
  - Flyway migration verification
  - JPA metamodel verification
  - plain domain tests

## New test structure

### API integration tests
These tests now run as Spring Boot random-port integration tests and continue to exercise the real HTTP stack through Rest Assured.

Files migrated:

- `BaselineApiTest`
- `FocusedQueryApiTest`
- `HealthResourceTest`
- `RichRelationshipApiTest`
- `ValidationBehaviorApiTest`

### Seed-data integration test
`SeedDataEnabledTest` now uses Spring Boot test properties directly instead of a Quarkus `TestProfile`.

It enables:

- `sampletracker.seed.enabled=true`
- isolated in-memory H2 datasource for the seeded test context

### Persistence and mapping tests
These tests now use Spring Boot context startup and Spring dependency injection:

- `FlywayMigrationTest`
- `DomainMappingTest`

### Domain-only tests
Pure domain tests remain plain JUnit tests without container startup:

- `RichRelationshipDomainTest`

## Files added

- `src/test/java/info/isaksson/erland/sampletracker/support/AbstractApiIntegrationTest.java`
- `src/test/java/info/isaksson/erland/sampletracker/support/AbstractSeededApiIntegrationTest.java`

## Files removed

- `src/test/java/info/isaksson/erland/sampletracker/bootstrap/SeedDataTestProfile.java`

## Verification to run locally

```bash
cd backend
mvn test
```

Optional narrower checks:

```bash
mvn -Dtest='*ApiTest' test
mvn -Dtest='*Seed*' test
mvn -Dtest='*Flyway*|*DomainMapping*' test
```

## Expected outcome

After this step, the backend test suite no longer depends on Quarkus test infrastructure and is positioned on Spring Boot testing foundations.

## Known limitation in this environment

I could perform the source migration and remove the Quarkus test-specific code, but I could not execute `mvn test` here because Maven is not installed in this container. Local execution is still needed to confirm compile/runtime parity before continuing to Step 12.
