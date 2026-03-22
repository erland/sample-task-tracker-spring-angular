package info.isaksson.erland.sampletracker.api;

import io.quarkus.test.junit.QuarkusTest;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.is;
import static org.hamcrest.CoreMatchers.notNullValue;

@QuarkusTest
class HealthResourceTest {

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
