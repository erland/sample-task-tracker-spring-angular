package info.isaksson.erland.sampletracker.api.dto;

public record LabelResponse(
        Long id,
        Long version,
        String name,
        String colorReference,
        int taskCount
) {
}
