package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.support.AbstractApiIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.equalTo;
import static org.hamcrest.CoreMatchers.is;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class FocusedQueryApiTest extends AbstractApiIntegrationTest {

    @Test
    void shouldFilterTasksByProjectId() {
        Long teamId = createTeam("Query Team", "qry");
        Long userId = createUser(teamId, "query-user", "query-user@example.com", "Query User");
        Long projectAId = createProject(teamId, userId, "QRY-1", "Project A");
        Long projectBId = createProject(teamId, userId, "QRY-2", "Project B");

        createTask(projectAId, userId, "Task A1");
        createTask(projectAId, userId, "Task A2");
        createTask(projectBId, userId, "Task B1");

        given()
                .queryParam("projectId", projectAId)
                .when()
                .get("/api/tasks")
                .then()
                .statusCode(200)
                .body("size()", is(2))
                .body("title", equalTo(List.of("Task A1", "Task A2")));
    }

    private Long createTeam(String name, String code) {
        return given().contentType("application/json").body(Map.of(
                "name", name,
                "code", code,
                "description", "Focused test team",
                "type", "PRODUCT"
        )).when().post("/api/teams").then().statusCode(201).extract().jsonPath().getLong("id");
    }

    private Long createUser(Long teamId, String username, String email, String displayName) {
        return given().contentType("application/json").body(Map.of(
                "username", username,
                "email", email,
                "displayName", displayName,
                "status", "ACTIVE",
                "teamId", teamId,
                "profile", Map.of(
                        "jobTitle", "Developer",
                        "location", "Sundsvall",
                        "phoneNumber", "555-10",
                        "bio", "Focused test user",
                        "avatarReference", "avatar://" + username
                )
        )).when().post("/api/users").then().statusCode(201).extract().jsonPath().getLong("id");
    }

    private Long createProject(Long teamId, Long userId, String key, String name) {
        return given().contentType("application/json").body(Map.of(
                "projectKey", key,
                "name", name,
                "summary", "Focused query test",
                "status", "ACTIVE",
                "teamId", teamId,
                "memberIds", List.of(userId),
                "details", Map.of(
                        "businessGoal", "Verify task queries",
                        "budgetCode", "BG-Q",
                        "riskClassification", "LOW",
                        "notes", "Focused query test"
                )
        )).when().post("/api/projects").then().statusCode(201).extract().jsonPath().getLong("id");
    }

    private Long createTask(Long projectId, Long assigneeId, String title) {
        return given().contentType("application/json").body(Map.of(
                "title", title,
                "description", title + " description",
                "priority", "MEDIUM",
                "status", "TODO",
                "projectId", projectId,
                "assigneeId", assigneeId,
                "effortEstimateHours", 3
        )).when().post("/api/tasks").then().statusCode(201).extract().jsonPath().getLong("id");
    }
}
