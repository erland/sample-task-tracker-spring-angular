package info.isaksson.erland.sampletracker.api.dto;

import info.isaksson.erland.sampletracker.domain.UserStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record UserRequest(
        @NotBlank @Size(max = 60) String username,
        @Email @NotBlank @Size(max = 255) String email,
        @NotBlank @Size(max = 160) String displayName,
        @NotNull UserStatus status,
        @NotNull @Positive Long teamId,
        @Valid @NotNull UserProfileDto profile
) {
}
