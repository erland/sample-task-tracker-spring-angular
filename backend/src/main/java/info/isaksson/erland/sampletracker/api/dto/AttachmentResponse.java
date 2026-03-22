package info.isaksson.erland.sampletracker.api.dto;

import java.time.Instant;

public record AttachmentResponse(
        Long id,
        Long version,
        String fileName,
        String mediaType,
        String storageReference,
        Instant uploadedAt,
        IdNamePair uploadedBy
) {
}
