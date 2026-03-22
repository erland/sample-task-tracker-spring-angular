package info.isaksson.erland.sampletracker.bootstrap;

import io.quarkus.test.junit.QuarkusTestProfile;
import java.util.Map;

public class SeedDataTestProfile implements QuarkusTestProfile {
    @Override
    public Map<String, String> getConfigOverrides() {
        return Map.of(
                "sampletracker.seed.enabled", "true",
                "quarkus.flyway.clean-at-start", "true",
                "quarkus.datasource.jdbc.url", "jdbc:h2:mem:sampletracker-seed;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE"
        );
    }
}
