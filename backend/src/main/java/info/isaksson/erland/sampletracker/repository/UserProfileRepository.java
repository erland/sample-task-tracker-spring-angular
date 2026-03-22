package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.UserProfile;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import org.springframework.stereotype.Repository;

@Repository
public class UserProfileRepository implements PanacheRepository<UserProfile> {
}
