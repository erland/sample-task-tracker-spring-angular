package info.isaksson.erland.sampletracker.api.dto;

import info.isaksson.erland.sampletracker.domain.ProjectStatus;
import java.util.List;

public record ProjectResponse(
        Long id,
        long version,
        String projectKey,
        String name,
        String summary,
        ProjectStatus status,
        IdNamePair team,
        ProjectDetailsDto details,
        List<IdNamePair> members,
        List<TaskSummaryDto> tasks
) {
}
