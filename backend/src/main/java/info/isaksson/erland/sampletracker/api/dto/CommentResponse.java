package info.isaksson.erland.sampletracker.api.dto;

import java.time.Instant;

public record CommentResponse(
        Long id,
        Long version,
        String content,
        Instant createdAt,
        IdNamePair author
) {
}
