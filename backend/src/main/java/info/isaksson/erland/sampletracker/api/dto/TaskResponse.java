package info.isaksson.erland.sampletracker.api.dto;

import info.isaksson.erland.sampletracker.domain.TaskPriority;
import info.isaksson.erland.sampletracker.domain.TaskStatus;
import java.time.LocalDate;

public record TaskResponse(
        Long id,
        long version,
        String title,
        String description,
        TaskPriority priority,
        TaskStatus status,
        LocalDate dueDate,
        Integer effortEstimateHours,
        IdNamePair project,
        IdNamePair assignee
) {
}
