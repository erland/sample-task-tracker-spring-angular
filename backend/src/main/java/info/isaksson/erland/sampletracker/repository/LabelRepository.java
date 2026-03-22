package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Label;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LabelRepository extends JpaRepository<Label, Long> {
    Optional<Label> findByNameIgnoreCase(String name);
}
