package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Team;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.Optional;

@ApplicationScoped
public class TeamRepository implements PanacheRepository<Team> {

    public Optional<Team> findByCode(String code) {
        return find("code", code).firstResultOptional();
    }

    public Optional<Team> findByName(String name) {
        return find("name", name).firstResultOptional();
    }
}
