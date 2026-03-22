package info.isaksson.erland.sampletracker.api.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record TaskDependencyRequest(
        @NotNull @Positive Long predecessorTaskId
) {
}
