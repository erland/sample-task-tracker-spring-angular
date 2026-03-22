package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.TaskDependency;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class TaskDependencyRepository implements PanacheRepository<TaskDependency> {
}
