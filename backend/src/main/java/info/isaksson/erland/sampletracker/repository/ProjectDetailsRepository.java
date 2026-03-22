package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.ProjectDetails;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectDetailsRepository extends JpaRepository<ProjectDetails, Long> {
}
