package info.isaksson.erland.sampletracker.domain;

import io.quarkus.test.junit.QuarkusTest;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertNotNull;

@QuarkusTest
class DomainMappingTest {

    @Inject
    EntityManager entityManager;

    @Test
    void shouldExposeAllBaselineEntitiesInTheJpaMetamodel() {
        assertNotNull(entityManager.getMetamodel().entity(Team.class));
        assertNotNull(entityManager.getMetamodel().entity(User.class));
        assertNotNull(entityManager.getMetamodel().entity(UserProfile.class));
        assertNotNull(entityManager.getMetamodel().entity(Project.class));
        assertNotNull(entityManager.getMetamodel().entity(ProjectDetails.class));
        assertNotNull(entityManager.getMetamodel().entity(Task.class));
        assertNotNull(entityManager.getMetamodel().entity(Label.class));
        assertNotNull(entityManager.getMetamodel().entity(Comment.class));
        assertNotNull(entityManager.getMetamodel().entity(Attachment.class));
        assertNotNull(entityManager.getMetamodel().entity(TaskDependency.class));
    }
}
