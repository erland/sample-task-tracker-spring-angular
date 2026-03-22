package info.isaksson.erland.sampletracker.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "task_dependencies")
public class TaskDependency extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "predecessor_task_id", nullable = false)
    private Task predecessorTask;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "successor_task_id", nullable = false)
    private Task successorTask;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (predecessorTask != null && successorTask != null && predecessorTask == successorTask) {
            throw new IllegalStateException("A task cannot depend on itself");
        }
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public Task getPredecessorTask() { return predecessorTask; }
    public void setPredecessorTask(Task predecessorTask) { this.predecessorTask = predecessorTask; }
    public Task getSuccessorTask() { return successorTask; }
    public void setSuccessorTask(Task successorTask) { this.successorTask = successorTask; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
