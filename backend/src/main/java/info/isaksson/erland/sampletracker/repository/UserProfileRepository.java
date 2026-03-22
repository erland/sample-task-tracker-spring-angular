package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {
}
