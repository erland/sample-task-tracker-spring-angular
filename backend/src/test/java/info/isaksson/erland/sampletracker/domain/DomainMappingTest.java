package info.isaksson.erland.sampletracker.domain;

import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.assertNotNull;

@SpringBootTest
@ActiveProfiles("test")
class DomainMappingTest {

    @Autowired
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
