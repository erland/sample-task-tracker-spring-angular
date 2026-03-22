package info.isaksson.erland.sampletracker.bootstrap;

import info.isaksson.erland.sampletracker.support.AbstractSeededApiIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "sampletracker.seed.enabled=true",
                "spring.datasource.url=jdbc:h2:mem:sampletracker-seed;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE",
                "spring.datasource.username=sa",
                "spring.datasource.password=sa",
                "spring.datasource.driver-class-name=org.h2.Driver",
                "spring.flyway.clean-disabled=false"
        }
)
class SeedDataEnabledTest extends AbstractSeededApiIntegrationTest {

    @Test
    void shouldExposeMeaningfulSeedDataWhenApplicationStarts() {
        given()
                .when().get("/api/projects")
                .then()
                .statusCode(200)
                .body("size()", greaterThanOrEqualTo(3))
                .body("name", hasItem("Architecture Browser"))
                .body("name", hasItem("Governance Mapping"));

        given()
                .when().get("/api/users")
                .then()
                .statusCode(200)
                .body("size()", greaterThanOrEqualTo(6))
                .body("displayName", hasItem("Erika Lind"))
                .body("displayName", hasItem("Sofia Nyberg"));
    }
}
