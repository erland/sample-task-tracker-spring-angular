package info.isaksson.erland.sampletracker.api.dto;

import info.isaksson.erland.sampletracker.domain.TaskPriority;
import info.isaksson.erland.sampletracker.domain.TaskStatus;

public record TaskSummaryDto(
        Long id,
        String title,
        TaskStatus status,
        TaskPriority priority,
        IdNamePair assignee
) {
}
