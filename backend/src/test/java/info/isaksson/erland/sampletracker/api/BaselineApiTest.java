package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.support.AbstractApiIntegrationTest;
import io.restassured.path.json.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.is;
import static org.hamcrest.Matchers.hasSize;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class BaselineApiTest extends AbstractApiIntegrationTest {

    @Test
    void shouldCreateAndReadBaselineEntitiesThroughRestApi() {
        Long teamId = given()
                .contentType("application/json")
                .body(Map.of(
                        "name", "Platform Engineering",
                        "code", "PLT",
                        "description", "Core platform team",
                        "type", "PLATFORM"
                ))
                .when()
                .post("/api/teams")
                .then()
                .statusCode(201)
                .body("name", is("Platform Engineering"))
                .extract()
                .jsonPath()
                .getLong("id");

        Long userId = given()
                .contentType("application/json")
                .body(Map.of(
                        "username", "alice",
                        "email", "alice@example.com",
                        "displayName", "Alice Andersson",
                        "status", "ACTIVE",
                        "teamId", teamId,
                        "profile", Map.of(
                                "jobTitle", "Architect",
                                "location", "Sundsvall",
                                "phoneNumber", "12345",
                                "bio", "Platform specialist",
                                "avatarReference", "avatar://alice"
                        )
                ))
                .when()
                .post("/api/users")
                .then()
                .statusCode(201)
                .body("team.id", is(teamId.intValue()))
                .extract()
                .jsonPath()
                .getLong("id");

        Long projectId = given()
                .contentType("application/json")
                .body(Map.of(
                        "projectKey", "ARCH-1",
                        "name", "Architecture Browser",
                        "summary", "Sample baseline project",
                        "status", "ACTIVE",
                        "teamId", teamId,
                        "memberIds", List.of(userId),
                        "details", Map.of(
                                "businessGoal", "Enable architecture exploration",
                                "budgetCode", "BG-100",
                                "riskClassification", "MEDIUM",
                                "notes", "Baseline API test"
                        )
                ))
                .when()
                .post("/api/projects")
                .then()
                .statusCode(201)
                .body("members", hasSize(1))
                .extract()
                .jsonPath()
                .getLong("id");

        given()
                .contentType("application/json")
                .body(Map.of(
                        "title", "Add REST endpoints",
                        "description", "Implement CRUD resources",
                        "priority", "HIGH",
                        "status", "IN_PROGRESS",
                        "projectId", projectId,
                        "assigneeId", userId,
                        "effortEstimateHours", 8
                ))
                .when()
                .post("/api/tasks")
                .then()
                .statusCode(201)
                .body("project.id", is(projectId.intValue()))
                .body("assignee.id", is(userId.intValue()));

        given()
                .when()
                .get("/api/projects/{id}", projectId)
                .then()
                .statusCode(200)
                .body("projectKey", is("ARCH-1"))
                .body("tasks", hasSize(1));

        given()
                .queryParam("projectId", projectId)
                .when()
                .get("/api/tasks")
                .then()
                .statusCode(200)
                .body("size()", is(1));
    }

    @Test
    void shouldRejectDuplicateUsername() {
        Long teamId = given()
                .contentType("application/json")
                .body(Map.of(
                        "name", "Delivery Alpha",
                        "code", "DALPHA",
                        "description", "Alpha team",
                        "type", "DELIVERY"
                ))
                .when()
                .post("/api/teams")
                .then()
                .statusCode(201)
                .extract()
                .jsonPath()
                .getLong("id");

        Map<String, Object> payload = Map.of(
                "username", "duplicate-user",
                "email", "first@example.com",
                "displayName", "First User",
                "status", "ACTIVE",
                "teamId", teamId,
                "profile", Map.of(
                        "jobTitle", "Developer",
                        "location", "Stockholm",
                        "phoneNumber", "555-1",
                        "bio", "First profile",
                        "avatarReference", "avatar://first"
                )
        );

        given().contentType("application/json").body(payload).when().post("/api/users").then().statusCode(201);

        JsonPath error = given()
                .contentType("application/json")
                .body(Map.of(
                        "username", "duplicate-user",
                        "email", "second@example.com",
                        "displayName", "Second User",
                        "status", "ACTIVE",
                        "teamId", teamId,
                        "profile", Map.of(
                                "jobTitle", "Developer",
                                "location", "Stockholm",
                                "phoneNumber", "555-2",
                                "bio", "Second profile",
                                "avatarReference", "avatar://second"
                        )
                ))
                .when()
                .post("/api/users")
                .then()
                .statusCode(409)
                .extract()
                .jsonPath();

        org.junit.jupiter.api.Assertions.assertEquals("CONFLICT", error.getString("code"));
    }
}
