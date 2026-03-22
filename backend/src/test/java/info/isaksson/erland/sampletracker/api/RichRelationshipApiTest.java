package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.support.AbstractApiIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.is;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class RichRelationshipApiTest extends AbstractApiIntegrationTest {

    @Test
    void shouldManageLabelsCommentsAttachmentsAndDependencies() {
        Long teamId = given()
                .contentType("application/json")
                .body(Map.of(
                        "name", "Integration Team",
                        "code", "INT",
                        "description", "Integration test team",
                        "type", "DELIVERY"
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
                        "username", "bob",
                        "email", "bob@example.com",
                        "displayName", "Bob Berg",
                        "status", "ACTIVE",
                        "teamId", teamId,
                        "profile", Map.of(
                                "jobTitle", "Developer",
                                "location", "Gothenburg",
                                "phoneNumber", "555-123",
                                "bio", "Builds APIs",
                                "avatarReference", "avatar://bob"
                        )
                ))
                .when()
                .post("/api/users")
                .then()
                .statusCode(201)
                .extract()
                .jsonPath()
                .getLong("id");

        Long projectId = given()
                .contentType("application/json")
                .body(Map.of(
                        "projectKey", "INT-1",
                        "name", "Integration Project",
                        "summary", "Relationship API test",
                        "status", "ACTIVE",
                        "teamId", teamId,
                        "memberIds", List.of(userId),
                        "details", Map.of(
                                "businessGoal", "Exercise richer APIs",
                                "budgetCode", "BG-200",
                                "riskClassification", "LOW",
                                "notes", "Step 9 verification"
                        )
                ))
                .when()
                .post("/api/projects")
                .then()
                .statusCode(201)
                .extract()
                .jsonPath()
                .getLong("id");

        Long taskAId = createTask(projectId, userId, "Task A");
        Long taskBId = createTask(projectId, userId, "Task B");

        Long labelId = given()
                .contentType("application/json")
                .body(Map.of(
                        "name", "blocked",
                        "colorReference", "red"
                ))
                .when()
                .post("/api/labels")
                .then()
                .statusCode(201)
                .body("name", is("blocked"))
                .extract()
                .jsonPath()
                .getLong("id");

        given()
                .when()
                .post("/api/tasks/{taskId}/labels/{labelId}", taskBId, labelId)
                .then()
                .statusCode(200)
                .body("id", is(labelId.intValue()));

        given()
                .when()
                .get("/api/tasks/{taskId}/labels", taskBId)
                .then()
                .statusCode(200)
                .body("size()", is(1))
                .body("[0].name", is("blocked"));

        given()
                .contentType("application/json")
                .body(Map.of(
                        "content", "Waiting for Task A to finish",
                        "authorId", userId
                ))
                .when()
                .post("/api/tasks/{taskId}/comments", taskBId)
                .then()
                .statusCode(201)
                .body("author.id", is(userId.intValue()));

        given()
                .contentType("application/json")
                .body(Map.of(
                        "fileName", "design-notes.md",
                        "mediaType", "text/markdown",
                        "storageReference", "attachment://design-notes",
                        "uploadedById", userId
                ))
                .when()
                .post("/api/tasks/{taskId}/attachments", taskBId)
                .then()
                .statusCode(201)
                .body("uploadedBy.id", is(userId.intValue()));

        given()
                .contentType("application/json")
                .body(Map.of("predecessorTaskId", taskAId))
                .when()
                .post("/api/tasks/{taskId}/dependencies", taskBId)
                .then()
                .statusCode(201)
                .body("predecessorTask.id", is(taskAId.intValue()))
                .body("successorTask.id", is(taskBId.intValue()));

        given()
                .when()
                .get("/api/tasks/{taskId}/comments", taskBId)
                .then()
                .statusCode(200)
                .body("size()", is(1));

        given()
                .when()
                .get("/api/tasks/{taskId}/attachments", taskBId)
                .then()
                .statusCode(200)
                .body("size()", is(1));

        given()
                .when()
                .get("/api/tasks/{taskId}/dependencies", taskBId)
                .then()
                .statusCode(200)
                .body("size()", is(1));

        given()
                .contentType("application/json")
                .body(Map.of("predecessorTaskId", taskBId))
                .when()
                .post("/api/tasks/{taskId}/dependencies", taskBId)
                .then()
                .statusCode(400)
                .body("code", is("BAD_REQUEST"));

        given()
                .contentType("application/json")
                .body(Map.of(
                        "name", "blocked",
                        "colorReference", "red"
                ))
                .when()
                .post("/api/labels")
                .then()
                .statusCode(409)
                .body("code", is("CONFLICT"));

        given()
                .when()
                .delete("/api/tasks/{taskId}/dependencies/{predecessorTaskId}", taskBId, taskAId)
                .then()
                .statusCode(204);

        given()
                .when()
                .delete("/api/tasks/{taskId}/labels/{labelId}", taskBId, labelId)
                .then()
                .statusCode(204);

        given()
                .when()
                .get("/api/labels")
                .then()
                .statusCode(200)
                .body("size()", greaterThanOrEqualTo(1));
    }

    private Long createTask(Long projectId, Long assigneeId, String title) {
        return given()
                .contentType("application/json")
                .body(Map.of(
                        "title", title,
                        "description", title + " description",
                        "priority", "MEDIUM",
                        "status", "TODO",
                        "projectId", projectId,
                        "assigneeId", assigneeId,
                        "effortEstimateHours", 4
                ))
                .when()
                .post("/api/tasks")
                .then()
                .statusCode(201)
                .extract()
                .jsonPath()
                .getLong("id");
    }
}
