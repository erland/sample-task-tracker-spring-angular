package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Comment;
import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class CommentRepository implements PanacheRepository<Comment> {
}
