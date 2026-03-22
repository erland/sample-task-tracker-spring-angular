package info.isaksson.erland.sampletracker.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LabelRequest(
        @NotBlank @Size(max = 80) String name,
        @Size(max = 40) String colorReference
) {
}
