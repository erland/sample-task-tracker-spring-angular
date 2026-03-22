package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Task;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.List;

@ApplicationScoped
public class TaskRepository implements PanacheRepository<Task> {

    public List<Task> listByProjectId(Long projectId) {
        return list("project.id", projectId);
    }
}
