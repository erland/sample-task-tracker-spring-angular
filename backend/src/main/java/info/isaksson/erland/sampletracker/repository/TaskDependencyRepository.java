package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.TaskDependency;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import org.springframework.stereotype.Repository;

@Repository
public class TaskDependencyRepository implements PanacheRepository<TaskDependency> {
}
