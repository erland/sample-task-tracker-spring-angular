package info.isaksson.erland.sampletracker.api.dto;

import info.isaksson.erland.sampletracker.domain.TeamType;

public record TeamResponse(
        Long id,
        long version,
        String name,
        String code,
        String description,
        TeamType type,
        int userCount,
        int projectCount
) {
}
