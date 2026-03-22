package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Comment;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import org.springframework.stereotype.Repository;

@Repository
public class CommentRepository implements PanacheRepository<Comment> {
}
