package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Label;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.Optional;

@ApplicationScoped
public class LabelRepository implements PanacheRepository<Label> {

    public Optional<Label> findByName(String name) {
        return find("lower(name)", name.toLowerCase()).firstResultOptional();
    }
}
