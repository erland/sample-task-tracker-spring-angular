# Step 4 — DI migration to Spring constructor injection

## What changed

This step migrates the backend bean wiring surface from CDI-style annotations to Spring-managed stereotypes and constructor injection, while intentionally leaving REST, startup hook, and Panache persistence behavior for later steps.

### Updated bean stereotypes

- `service/*` now use `@Service`
- `repository/*` now use `@Repository`
- `api/mapper/ApiMapper` now uses `@Component`
- `bootstrap/StartupSeedData` now uses `@Component`

### Injection changes

- Removed field-level `@Inject` usage from `StartupSeedData`
- Replaced it with explicit constructor injection
- Main service classes already used constructor injection and were retained as-is

## Intentional non-goals of this step

- JAX-RS resources are still JAX-RS resources and are not yet converted to Spring MVC controllers
- `StartupSeedData` still uses Quarkus startup observation and MicroProfile config because the startup hook migration belongs to a later step
- Panache repositories remain in place until the persistence migration step
- Quarkus test annotations and runtime-specific tests still remain

## Result

The backend source now uses Spring stereotypes and explicit constructor injection for the primary bean graph, reducing CDI coupling before the controller and repository migrations.

## Recommended local verification

```bash
cd backend
grep -R "@Inject\|@ApplicationScoped" src/main/java || true
mvn -q -DskipTests compile
```

### Expected note

Compile failures may still remain because later migration steps have not yet replaced:

- JAX-RS resources
- Quarkus startup observation
- Panache persistence
- Quarkus test infrastructure
