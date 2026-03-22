package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.UserProfile;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class UserProfileRepository implements PanacheRepository<UserProfile> {
}
