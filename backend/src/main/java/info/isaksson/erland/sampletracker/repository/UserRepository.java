package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    @EntityGraph(attributePaths = {"team", "profile", "memberProjects", "assignedTasks"})
    List<User> findAllBy();

    @EntityGraph(attributePaths = {"team", "profile", "memberProjects", "assignedTasks"})
    Optional<User> findDetailedById(Long id);

    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
}
