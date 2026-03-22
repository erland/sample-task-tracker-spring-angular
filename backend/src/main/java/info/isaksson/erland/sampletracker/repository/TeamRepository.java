package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Team;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TeamRepository extends JpaRepository<Team, Long> {
    @EntityGraph(attributePaths = {"users", "projects"})
    List<Team> findAllBy();

    @EntityGraph(attributePaths = {"users", "projects"})
    Optional<Team> findDetailedById(Long id);

    Optional<Team> findByCode(String code);
    Optional<Team> findByNameIgnoreCase(String name);
}
