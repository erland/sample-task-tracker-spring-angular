package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Team;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public class TeamRepository implements PanacheRepository<Team> {

    public Optional<Team> findByCode(String code) {
        return find("code", code).firstResultOptional();
    }

    public Optional<Team> findByName(String name) {
        return find("name", name).firstResultOptional();
    }
}
