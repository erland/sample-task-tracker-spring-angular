package info.isaksson.erland.sampletracker.service;

import info.isaksson.erland.sampletracker.api.dto.TaskRequest;
import info.isaksson.erland.sampletracker.api.error.ApiConflictException;
import info.isaksson.erland.sampletracker.api.error.ApiNotFoundException;
import info.isaksson.erland.sampletracker.domain.Project;
import info.isaksson.erland.sampletracker.domain.Task;
import info.isaksson.erland.sampletracker.domain.User;
import info.isaksson.erland.sampletracker.domain.UserStatus;
import info.isaksson.erland.sampletracker.repository.ProjectRepository;
import info.isaksson.erland.sampletracker.repository.TaskRepository;
import info.isaksson.erland.sampletracker.repository.UserRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import java.util.Comparator;
import java.util.List;

@ApplicationScoped
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, ProjectRepository projectRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    public List<Task> listAll() {
        return listAll(null);
    }

    public List<Task> listAll(Long projectId) {
        List<Task> tasks = projectId == null ? taskRepository.listAll() : taskRepository.listByProjectId(projectId);
        return tasks.stream()
                .sorted(Comparator.comparing(Task::getTitle, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    public Task getById(Long id) {
        return taskRepository.findByIdOptional(id)
                .orElseThrow(() -> new ApiNotFoundException("Task %d was not found".formatted(id)));
    }

    @Transactional
    public Task create(TaskRequest request) {
        Task task = new Task();
        apply(task, request);
        taskRepository.persist(task);
        return task;
    }

    @Transactional
    public Task update(Long id, TaskRequest request) {
        Task task = getById(id);
        apply(task, request);
        return task;
    }

    private void apply(Task task, TaskRequest request) {
        Project project = projectRepository.findByIdOptional(request.projectId())
                .orElseThrow(() -> new ApiNotFoundException("Project %d was not found".formatted(request.projectId())));
        User assignee = null;
        if (request.assigneeId() != null) {
            assignee = userRepository.findByIdOptional(request.assigneeId())
                    .orElseThrow(() -> new ApiNotFoundException("User %d was not found".formatted(request.assigneeId())));
            if (!assignee.getTeam().getId().equals(project.getTeam().getId())) {
                throw new ApiConflictException("Task assignee must belong to the same team as the project");
            }
            if (assignee.getStatus() != UserStatus.ACTIVE) {
                throw new ApiConflictException("Task assignee must be an active user");
            }
            final Long assigneeId = assignee.getId();
            boolean projectMember = project.getMembers().stream().anyMatch(member -> member.getId().equals(assigneeId));
            if (!projectMember) {
                throw new ApiConflictException("Task assignee must be a project member");
            }
        }
        String title = ValidationSupport.normalizeRequired(request.title(), "Task title");
        boolean duplicateTitle = taskRepository.listByProjectId(project.getId()).stream()
                .filter(existing -> task.getId() == null || !existing.getId().equals(task.getId()))
                .anyMatch(existing -> existing.getTitle().equalsIgnoreCase(title));
        if (duplicateTitle) {
            throw new ApiConflictException("Task title already exists in project: " + title);
        }
        task.setTitle(title);
        task.setDescription(ValidationSupport.normalizeOptional(request.description()));
        task.setPriority(request.priority());
        task.setStatus(request.status());
        task.setDueDate(request.dueDate());
        task.setEffortEstimateHours(request.effortEstimateHours());
        task.setProject(project);
        task.setAssignee(assignee);
    }
}
