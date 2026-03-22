package info.isaksson.erland.sampletracker.api.dto;

import info.isaksson.erland.sampletracker.domain.TeamType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TeamRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Size(max = 32) String code,
        @Size(max = 2000) String description,
        @NotNull TeamType type
) {
}
