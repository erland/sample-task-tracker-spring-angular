# Spring Migration Step 2 — Maven build and dependency foundations

## Objective

Replace the Quarkus build foundation with Spring Boot foundation dependencies while keeping the existing source tree in place.

## Changes applied

### `backend/pom.xml`

Replaced the Quarkus BOM/plugin/dependencies with Spring Boot foundations:

- parent: `org.springframework.boot:spring-boot-starter-parent:3.4.4`
- `spring-boot-starter-web`
- `spring-boot-starter-data-jpa`
- `spring-boot-starter-validation`
- `spring-boot-starter-actuator`
- `flyway-core`
- `flyway-database-postgresql`
- `postgresql`
- `spring-boot-starter-test`
- retained `rest-assured` for test migration continuity
- replaced Quarkus H2 test dependency with `com.h2database:h2`
- replaced `quarkus-maven-plugin` with `spring-boot-maven-plugin`

## Intentional non-goals in this step

This step does **not** yet make the backend compile or run successfully.

The codebase still contains framework-coupled classes that reference Quarkus and JAX-RS APIs, including for example:

- `@Path`, `@GET`, `@POST`, `@PUT`, `@DELETE`
- `@Inject`
- Quarkus test annotations such as `@QuarkusTest`
- Panache repositories and queries
- Quarkus configuration keys in `application.properties`

Those will be handled in later steps.

## Expected compile status after this step

Dependency resolution should now align with Spring Boot, but compilation is still expected to fail until later migration steps replace:

- JAX-RS resources with Spring MVC controllers
- CDI injection with Spring constructor injection
- Panache repositories with Spring Data JPA or explicit Spring repositories
- Quarkus test infrastructure with Spring Boot test infrastructure

## Local verification commands

Run locally from `backend/`:

```bash
mvn -q -DskipTests dependency:tree
mvn -q -DskipTests compile
```

Expected outcome:

- dependency tree resolves using Spring Boot artifacts
- compile may still fail because source code has not yet been migrated off Quarkus/JAX-RS/Panache APIs

## Known next blockers

Before the backend can compile as a Spring app, the next steps need to introduce:

1. a Spring Boot application class
2. Spring configuration properties
3. Spring bean annotations and constructor injection
4. Spring MVC controllers
5. Spring repositories
