package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.support.AbstractApiIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.is;
import static org.hamcrest.CoreMatchers.notNullValue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class HealthControllerTest extends AbstractApiIntegrationTest {

    @Test
    void shouldReturnHealthPayload() {
        given()
          .when().get("/api/health")
          .then()
             .statusCode(200)
             .body("status", is("UP"))
             .body("application", is("sample-architecture-browser-backend"))
             .body("timestamp", notNullValue());
    }
}
