package info.isaksson.erland.sampletracker.api.dto;

import jakarta.validation.constraints.Size;

public record UserProfileDto(
        @Size(max = 120) String jobTitle,
        @Size(max = 120) String location,
        @Size(max = 50) String phoneNumber,
        @Size(max = 4000) String bio,
        @Size(max = 1000) String avatarReference
) {
}
