package info.isaksson.erland.sampletracker.api.dto;

import info.isaksson.erland.sampletracker.domain.RiskClassification;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ProjectDetailsDto(
        @NotBlank @Size(max = 500) String businessGoal,
        @NotBlank @Size(max = 40) String budgetCode,
        @NotNull RiskClassification riskClassification,
        LocalDate targetDate,
        @Size(max = 4000) String notes
) {
}
