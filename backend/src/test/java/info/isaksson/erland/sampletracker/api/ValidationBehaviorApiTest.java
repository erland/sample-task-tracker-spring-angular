package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.support.AbstractApiIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.containsString;
import static org.hamcrest.CoreMatchers.is;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class ValidationBehaviorApiTest extends AbstractApiIntegrationTest {

    @Test
    void shouldRejectDuplicateProjectMembersInRequest() {
        Long teamId = given()
                .contentType("application/json")
                .body(Map.of(
                        "name", "Validation Team",
                        "code", "val",
                        "description", "Validation checks",
                        "type", "PRODUCT"
                ))
                .when()
                .post("/api/teams")
                .then()
                .statusCode(201)
                .extract()
                .jsonPath()
                .getLong("id");

        Long userId = given()
                .contentType("application/json")
                .body(Map.of(
                        "username", "validator",
                        "email", "validator@example.com",
                        "displayName", "Validation User",
                        "status", "ACTIVE",
                        "teamId", teamId,
                        "profile", Map.of(
                                "jobTitle", "Tester",
                                "location", "Sundsvall",
                                "phoneNumber", "555-8",
                                "bio", "Validates requests",
                                "avatarReference", "avatar://validator"
                        )
                ))
                .when()
                .post("/api/users")
                .then()
                .statusCode(201)
                .extract()
                .jsonPath()
                .getLong("id");

        given()
                .contentType("application/json")
                .body(Map.of(
                        "projectKey", " val-1 ",
                        "name", "Validation Project",
                        "summary", "duplicate members",
                        "status", "ACTIVE",
                        "teamId", teamId,
                        "memberIds", List.of(userId, userId),
                        "details", Map.of(
                                "businessGoal", "Exercise validation",
                                "budgetCode", " bg-9 ",
                                "riskClassification", "LOW",
                                "notes", "Validation test"
                        )
                ))
                .when()
                .post("/api/projects")
                .then()
                .statusCode(400)
                .body("code", is("BAD_REQUEST"))
                .body("message", containsString("memberIds contains duplicate value"));
    }

    @Test
    void shouldRejectTaskAssigneeThatIsNotProjectMember() {
        Long teamId = given()
                .contentType("application/json")
                .body(Map.of(
                        "name", "Task Validation Team",
                        "code", "taskv",
                        "description", "Task validation checks",
                        "type", "PRODUCT"
                ))
                .when()
                .post("/api/teams")
                .then()
                .statusCode(201)
                .extract()
                .jsonPath()
                .getLong("id");

        Long memberId = createUser(teamId, "member-one", "member-one@example.com", "Member One");
        Long outsiderId = createUser(teamId, "outsider", "outsider@example.com", "Outsider User");

        Long projectId = given()
                .contentType("application/json")
                .body(Map.of(
                        "projectKey", "task-1",
                        "name", "Task Validation Project",
                        "summary", "assignee validation",
                        "status", "ACTIVE",
                        "teamId", teamId,
                        "memberIds", List.of(memberId),
                        "details", Map.of(
                                "businessGoal", "Only project members may be assigned",
                                "budgetCode", "task-9",
                                "riskClassification", "LOW",
                                "notes", "Validation test"
                        )
                ))
                .when()
                .post("/api/projects")
                .then()
                .statusCode(201)
                .extract()
                .jsonPath()
                .getLong("id");

        given()
                .contentType("application/json")
                .body(Map.of(
                        "title", "Non-member assignment",
                        "description", "Should fail",
                        "priority", "MEDIUM",
                        "status", "TODO",
                        "projectId", projectId,
                        "assigneeId", outsiderId,
                        "effortEstimateHours", 2
                ))
                .when()
                .post("/api/tasks")
                .then()
                .statusCode(409)
                .body("code", is("CONFLICT"))
                .body("message", containsString("project member"));
    }

    private Long createUser(Long teamId, String username, String email, String displayName) {
        return given()
                .contentType("application/json")
                .body(Map.of(
                        "username", username,
                        "email", email,
                        "displayName", displayName,
                        "status", "ACTIVE",
                        "teamId", teamId,
                        "profile", Map.of(
                                "jobTitle", "Developer",
                                "location", "Sundsvall",
                                "phoneNumber", "555-9",
                                "bio", "Test user",
                                "avatarReference", "avatar://" + username
                        )
                ))
                .when()
                .post("/api/users")
                .then()
                .statusCode(201)
                .extract()
                .jsonPath()
                .getLong("id");
    }
}
