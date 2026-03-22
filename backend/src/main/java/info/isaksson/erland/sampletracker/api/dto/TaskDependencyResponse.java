package info.isaksson.erland.sampletracker.api.dto;

import java.time.Instant;

public record TaskDependencyResponse(
        Long id,
        Long version,
        IdNamePair predecessorTask,
        IdNamePair successorTask,
        Instant createdAt
) {
}
