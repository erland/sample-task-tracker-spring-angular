package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.ProjectDetails;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class ProjectDetailsRepository implements PanacheRepository<ProjectDetails> {
}
