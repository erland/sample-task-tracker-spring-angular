package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Task;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {
    @EntityGraph(attributePaths = {"project", "assignee"})
    List<Task> findAllBy();

    @EntityGraph(attributePaths = {"project", "assignee"})
    List<Task> findByProjectId(Long projectId);

    @EntityGraph(attributePaths = {
            "project",
            "project.team",
            "project.members",
            "assignee",
            "labels",
            "labels.tasks",
            "comments",
            "comments.author",
            "attachments",
            "attachments.uploadedBy",
            "prerequisites",
            "prerequisites.predecessorTask",
            "dependents"
    })
    Optional<Task> findDetailedById(Long id);
}
