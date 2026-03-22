package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Comment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentRepository extends JpaRepository<Comment, Long> {
}
