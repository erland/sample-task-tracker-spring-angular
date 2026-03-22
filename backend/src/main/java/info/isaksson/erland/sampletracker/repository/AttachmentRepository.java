package info.isaksson.erland.sampletracker.repository;

import info.isaksson.erland.sampletracker.domain.Attachment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttachmentRepository extends JpaRepository<Attachment, Long> {
}
