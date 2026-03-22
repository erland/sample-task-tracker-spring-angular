package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Team;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TeamRepository extends JpaRepository<Team, Long> {
    Optional<Team> findByCode(String code);
    Optional<Team> findByName(String name);
}
