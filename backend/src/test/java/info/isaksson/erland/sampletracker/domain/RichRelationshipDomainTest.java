package info.isaksson.erland.sampletracker.domain;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class RichRelationshipDomainTest {

    @Test
    void shouldRejectSelfDependency() {
        Task task = new Task();
        assertThrows(IllegalArgumentException.class, () -> task.addDependencyOn(task));
    }

    @Test
    void shouldRejectDuplicateDependency() {
        Task predecessor = new Task();
        Task successor = new Task();

        successor.addDependencyOn(predecessor);

        assertThrows(IllegalArgumentException.class, () -> successor.addDependencyOn(predecessor));
    }

    @Test
    void shouldMaintainBidirectionalTaskLabels() {
        Task task = new Task();
        Label label = new Label();

        task.addLabel(label);

        assertEquals(1, task.getLabels().size());
        assertEquals(1, label.getTasks().size());
    }
}
