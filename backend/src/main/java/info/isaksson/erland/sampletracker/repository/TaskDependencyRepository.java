package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.TaskDependency;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskDependencyRepository extends JpaRepository<TaskDependency, Long> {
}
