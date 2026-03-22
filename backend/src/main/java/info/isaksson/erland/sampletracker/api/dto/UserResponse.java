package info.isaksson.erland.sampletracker.api.dto;

import info.isaksson.erland.sampletracker.domain.UserStatus;
import java.util.List;

public record UserResponse(
        Long id,
        long version,
        String username,
        String email,
        String displayName,
        UserStatus status,
        IdNamePair team,
        UserProfileDto profile,
        List<IdNamePair> memberProjects,
        int assignedTaskCount
) {
}
