package info.isaksson.erland.sampletracker.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record AttachmentRequest(
        @NotBlank @Size(max = 255) String fileName,
        @NotBlank @Size(max = 120) String mediaType,
        @NotBlank @Size(max = 1000) String storageReference,
        @NotNull @Positive Long uploadedById
) {
}
