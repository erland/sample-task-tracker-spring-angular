package info.isaksson.erland.sampletracker.api.dto;

import jakarta.validation.constraints.NotNull;

public record TaskDependencyRequest(
        @NotNull Long predecessorTaskId
) {
}
