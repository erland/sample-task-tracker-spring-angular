package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByProjectId(Long projectId);
}
