package info.isaksson.erland.sampletracker.bootstrap;

import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.junit.TestProfile;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;

@QuarkusTest
@TestProfile(SeedDataTestProfile.class)
class SeedDataEnabledTest {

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
