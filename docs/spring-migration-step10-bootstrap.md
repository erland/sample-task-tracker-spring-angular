# Spring Migration Step 10 — Rebuild startup seed/bootstrap behavior with Spring Boot

## What changed

This step replaces the remaining Quarkus startup hook in `StartupSeedData` with a Spring Boot startup mechanism.

Updated file:

- `backend/src/main/java/info/isaksson/erland/sampletracker/bootstrap/StartupSeedData.java`

## Implemented changes

1. Replaced Quarkus startup integration:
   - removed `@Observes StartupEvent`
   - removed `io.quarkus.runtime.StartupEvent`
   - removed `jakarta.enterprise.event.Observes`
2. Replaced MicroProfile config injection:
   - removed `@ConfigProperty`
   - added constructor-injected `@Value("${sampletracker.seed.enabled:true}")`
3. Replaced transactional annotation source:
   - removed `jakarta.transaction.Transactional`
   - added Spring `org.springframework.transaction.annotation.Transactional`
4. Rebuilt startup behavior around Spring Boot:
   - `StartupSeedData` now implements `ApplicationRunner`
   - `run(ApplicationArguments args)` delegates to `seedIfNeeded()`
5. Simplified the seed component:
   - removed unused repository dependencies from the constructor
   - kept seed gating behavior based on:
     - `sampletracker.seed.enabled`
     - whether any teams already exist

## Preserved behavior

The seed component still:

- runs automatically during application startup
- skips seeding when disabled
- skips seeding if data already exists
- populates the same demo teams, users, projects, tasks, labels, comments, attachments, and dependencies

## Notes

This step intentionally keeps the seed logic itself mostly unchanged. The goal here is only to replace the startup/bootstrap mechanism with a Spring-native equivalent.

## Suggested local verification

```bash
cd backend
grep -R "StartupEvent\|Observes\|ConfigProperty" src/main/java || true
mvn -q -DskipTests compile
mvn spring-boot:run
```

Then verify that:

- the backend starts successfully
- the database migrates
- initial seed data appears on first boot
- a second boot does not duplicate the data

## Remaining later steps

- Step 11: migrate tests to Spring Boot test infrastructure
- Step 12: update Docker packaging and local runtime
- Step 13: clean out leftover Quarkus references
- Step 14: parity verification
