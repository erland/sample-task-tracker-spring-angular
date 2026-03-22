package info.isaksson.erland.sampletracker.domain;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "tasks")
public class Task extends BaseEntity {

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 4000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private TaskPriority priority = TaskPriority.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private TaskStatus status = TaskStatus.TODO;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "effort_estimate_hours")
    private Integer effortEstimateHours;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignee_id")
    private User assignee;

    @ManyToMany
    @JoinTable(
            name = "task_labels",
            joinColumns = @JoinColumn(name = "task_id"),
            inverseJoinColumns = @JoinColumn(name = "label_id")
    )
    private Set<Label> labels = new LinkedHashSet<>();

    @OneToMany(mappedBy = "task", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<Comment> comments = new LinkedHashSet<>();

    @OneToMany(mappedBy = "task", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<Attachment> attachments = new LinkedHashSet<>();

    @OneToMany(mappedBy = "successorTask", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<TaskDependency> prerequisites = new LinkedHashSet<>();

    @OneToMany(mappedBy = "predecessorTask", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<TaskDependency> dependents = new LinkedHashSet<>();

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public TaskPriority getPriority() { return priority; }
    public void setPriority(TaskPriority priority) { this.priority = priority; }
    public TaskStatus getStatus() { return status; }
    public void setStatus(TaskStatus status) { this.status = status; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public Integer getEffortEstimateHours() { return effortEstimateHours; }
    public void setEffortEstimateHours(Integer effortEstimateHours) { this.effortEstimateHours = effortEstimateHours; }
    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }
    public User getAssignee() { return assignee; }
    public void setAssignee(User assignee) { this.assignee = assignee; }
    public Set<Label> getLabels() { return labels; }
    public Set<Comment> getComments() { return comments; }
    public Set<Attachment> getAttachments() { return attachments; }
    public Set<TaskDependency> getPrerequisites() { return prerequisites; }
    public Set<TaskDependency> getDependents() { return dependents; }

    public void addLabel(Label label) {
        labels.add(label);
        label.getTasks().add(this);
    }

    public void removeLabel(Label label) {
        labels.remove(label);
        label.getTasks().remove(this);
    }

    public void addComment(Comment comment) {
        comments.add(comment);
        comment.setTask(this);
    }

    public void addAttachment(Attachment attachment) {
        attachments.add(attachment);
        attachment.setTask(this);
    }

    public TaskDependency addDependencyOn(Task predecessorTask) {
        if (predecessorTask == null) {
            throw new IllegalArgumentException("Predecessor task is required");
        }
        if (predecessorTask == this) {
            throw new IllegalArgumentException("A task cannot depend on itself");
        }
        boolean exists = prerequisites.stream()
                .anyMatch(dependency -> dependency.getPredecessorTask() == predecessorTask);
        if (exists) {
            throw new IllegalArgumentException("Duplicate task dependency");
        }
        TaskDependency dependency = new TaskDependency();
        dependency.setPredecessorTask(predecessorTask);
        dependency.setSuccessorTask(this);
        prerequisites.add(dependency);
        predecessorTask.getDependents().add(dependency);
        return dependency;
    }

    public void removeDependencyOn(Task predecessorTask) {
        TaskDependency dependency = prerequisites.stream()
                .filter(candidate -> candidate.getPredecessorTask() == predecessorTask)
                .findFirst()
                .orElse(null);
        if (dependency != null) {
            prerequisites.remove(dependency);
            predecessorTask.getDependents().remove(dependency);
        }
    }
}
