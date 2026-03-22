package info.isaksson.erland.sampletracker.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CommentRequest(
        @NotBlank @Size(max = 4000) String content,
        @NotNull @Positive Long authorId
) {
}
