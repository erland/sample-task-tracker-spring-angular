package info.isaksson.erland.sampletracker.persistence;

import io.quarkus.test.junit.QuarkusTest;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

@QuarkusTest
class FlywayMigrationTest {

    @Inject
    EntityManager entityManager;

    @Test
    void shouldApplyBaselineMigrationAtStartup() {
        Number count = (Number) entityManager
                .createNativeQuery("select count(*) from \"flyway_schema_history\" where \"version\" = '1'")
                .getSingleResult();
        assertEquals(1L, count.longValue());

        Number countV2 = (Number) entityManager
                .createNativeQuery("select count(*) from \"flyway_schema_history\" where \"version\" = '2'")
                .getSingleResult();
        assertEquals(1L, countV2.longValue());
    }

    @Test
    void shouldCreateExpectedBaselineTables() {
        @SuppressWarnings("unchecked")
        var rows = entityManager
                .createNativeQuery("select table_name from information_schema.tables where table_schema = 'PUBLIC'")
                .getResultList();
        assertFalse(rows.isEmpty());
        assertFalse(rows.stream().noneMatch(row -> "LABELS".equals(row)));
        assertFalse(rows.stream().noneMatch(row -> "COMMENTS".equals(row)));
        assertFalse(rows.stream().noneMatch(row -> "ATTACHMENTS".equals(row)));
        assertFalse(rows.stream().noneMatch(row -> "TASK_DEPENDENCIES".equals(row)));
    }
}
