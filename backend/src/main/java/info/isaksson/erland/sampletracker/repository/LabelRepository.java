package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Label;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LabelRepository extends JpaRepository<Label, Long> {
    @EntityGraph(attributePaths = {"tasks"})
    List<Label> findAllBy();

    Optional<Label> findByNameIgnoreCase(String name);
}
