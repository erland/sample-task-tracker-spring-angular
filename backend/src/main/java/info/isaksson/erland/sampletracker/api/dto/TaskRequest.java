package info.isaksson.erland.sampletracker.api.dto;

import info.isaksson.erland.sampletracker.domain.TaskPriority;
import info.isaksson.erland.sampletracker.domain.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record TaskRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 4000) String description,
        @NotNull TaskPriority priority,
        @NotNull TaskStatus status,
        LocalDate dueDate,
        @PositiveOrZero Integer effortEstimateHours,
        @NotNull @Positive Long projectId,
        @Positive Long assigneeId
) {
}
