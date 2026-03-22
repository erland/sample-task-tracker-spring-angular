package info.isaksson.erland.sampletracker.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "project_details")
public class ProjectDetails extends BaseEntity {

    @Column(name = "business_goal", nullable = false, length = 500)
    private String businessGoal;

    @Column(name = "budget_code", nullable = false, length = 80)
    private String budgetCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "risk_classification", nullable = false, length = 32)
    private RiskClassification riskClassification = RiskClassification.MEDIUM;

    @Column(name = "target_date")
    private LocalDate targetDate;

    @Column(length = 2000)
    private String notes;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false, unique = true)
    private Project project;

    public String getBusinessGoal() { return businessGoal; }
    public void setBusinessGoal(String businessGoal) { this.businessGoal = businessGoal; }
    public String getBudgetCode() { return budgetCode; }
    public void setBudgetCode(String budgetCode) { this.budgetCode = budgetCode; }
    public RiskClassification getRiskClassification() { return riskClassification; }
    public void setRiskClassification(RiskClassification riskClassification) { this.riskClassification = riskClassification; }
    public LocalDate getTargetDate() { return targetDate; }
    public void setTargetDate(LocalDate targetDate) { this.targetDate = targetDate; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public Project getProject() { return project; }

    public void setProject(Project project) {
        this.project = project;
        if (project != null && project.getDetails() != this) {
            project.setDetails(this);
        }
    }
}
