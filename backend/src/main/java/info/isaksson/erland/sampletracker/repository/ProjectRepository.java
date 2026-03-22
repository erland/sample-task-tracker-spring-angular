package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Project;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    @EntityGraph(attributePaths = {"team", "details", "members", "tasks", "tasks.assignee"})
    List<Project> findAllBy();

    @EntityGraph(attributePaths = {"team", "details", "members", "tasks", "tasks.assignee"})
    Optional<Project> findDetailedById(Long id);

    Optional<Project> findByProjectKey(String projectKey);
}
