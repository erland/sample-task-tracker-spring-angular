package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Project;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.Optional;

@ApplicationScoped
public class ProjectRepository implements PanacheRepository<Project> {

    public Optional<Project> findByProjectKey(String projectKey) {
        return find("projectKey", projectKey).firstResultOptional();
    }
}
