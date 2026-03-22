# Step 6 — Replace Quarkus/Panache persistence with Spring Data JPA repositories

## What changed

- Replaced all repository classes based on `PanacheRepository` with Spring Data JPA repository interfaces based on `JpaRepository`.
- Removed remaining Panache imports from `backend/src/main/java/info/isaksson/erland/sampletracker/repository`.
- Migrated repository APIs used by services from Panache-style methods to Spring Data equivalents:
  - `listAll()` -> `findAll()`
  - `findByIdOptional(...)` -> `findById(...)`
  - `persist(...)` -> `save(...)`
  - `listByProjectId(...)` -> `findByProjectId(...)`
- Preserved repository-specific lookup behavior with Spring Data method names:
  - `findByProjectKey(...)`
  - `findByUsername(...)`
  - `findByEmail(...)`
  - `findByCode(...)`
  - `findByName(...)`
  - `findByNameIgnoreCase(...)` for labels

## Files updated

- `backend/src/main/java/info/isaksson/erland/sampletracker/repository/*.java`
- `backend/src/main/java/info/isaksson/erland/sampletracker/service/*.java`
- `backend/src/main/java/info/isaksson/erland/sampletracker/bootstrap/StartupSeedData.java`

## Notes

- This step intentionally keeps the current domain model and service-layer orchestration intact.
- JPA entity structure and Flyway migrations are unchanged.
- Quarkus startup hooks and test infrastructure are still pending later steps.
- The repository migration is now Spring-native, but full compile/runtime parity still depends on later migration steps.
