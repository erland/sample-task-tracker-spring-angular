package info.isaksson.erland.sampletracker.service;

import info.isaksson.erland.sampletracker.api.dto.AttachmentRequest;
import info.isaksson.erland.sampletracker.api.dto.CommentRequest;
import info.isaksson.erland.sampletracker.api.dto.TaskDependencyRequest;
import info.isaksson.erland.sampletracker.api.error.ApiBadRequestException;
import info.isaksson.erland.sampletracker.api.error.ApiConflictException;
import info.isaksson.erland.sampletracker.api.error.ApiNotFoundException;
import info.isaksson.erland.sampletracker.domain.Attachment;
import info.isaksson.erland.sampletracker.domain.Comment;
import info.isaksson.erland.sampletracker.domain.Label;
import info.isaksson.erland.sampletracker.domain.Task;
import info.isaksson.erland.sampletracker.domain.TaskDependency;
import info.isaksson.erland.sampletracker.domain.User;
import info.isaksson.erland.sampletracker.domain.UserStatus;
import info.isaksson.erland.sampletracker.repository.AttachmentRepository;
import info.isaksson.erland.sampletracker.repository.CommentRepository;
import info.isaksson.erland.sampletracker.repository.LabelRepository;
import info.isaksson.erland.sampletracker.repository.TaskDependencyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
public class TaskCollaborationService {

    private final TaskService taskService;
    private final UserService userService;
    private final LabelRepository labelRepository;
    private final CommentRepository commentRepository;
    private final AttachmentRepository attachmentRepository;
    private final TaskDependencyRepository taskDependencyRepository;

    public TaskCollaborationService(
            TaskService taskService,
            UserService userService,
            LabelRepository labelRepository,
            CommentRepository commentRepository,
            AttachmentRepository attachmentRepository,
            TaskDependencyRepository taskDependencyRepository
    ) {
        this.taskService = taskService;
        this.userService = userService;
        this.labelRepository = labelRepository;
        this.commentRepository = commentRepository;
        this.attachmentRepository = attachmentRepository;
        this.taskDependencyRepository = taskDependencyRepository;
    }

    @Transactional(readOnly = true)
    public List<Label> listLabels(Long taskId) {
        return taskService.getById(taskId).getLabels().stream()
                .sorted(Comparator.comparing(Label::getName, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    @Transactional
    public Label assignLabel(Long taskId, Long labelId) {
        Task task = taskService.getById(taskId);
        Label label = labelRepository.findById(labelId)
                .orElseThrow(() -> new ApiNotFoundException("Label %d was not found".formatted(labelId)));
        boolean alreadyAssigned = task.getLabels().stream().anyMatch(existing -> existing.getId().equals(labelId));
        if (alreadyAssigned) {
            throw new ApiConflictException("Task %d already has label %s".formatted(taskId, label.getName()));
        }
        task.addLabel(label);
        return label;
    }

    @Transactional
    public void removeLabel(Long taskId, Long labelId) {
        Task task = taskService.getById(taskId);
        Label label = labelRepository.findById(labelId)
                .orElseThrow(() -> new ApiNotFoundException("Label %d was not found".formatted(labelId)));
        boolean removed = task.getLabels().removeIf(existing -> existing.getId().equals(labelId));
        if (!removed) {
            throw new ApiNotFoundException("Task %d does not have label %d".formatted(taskId, labelId));
        }
        label.getTasks().remove(task);
    }

    @Transactional(readOnly = true)
    public List<Comment> listComments(Long taskId) {
        return taskService.getById(taskId).getComments().stream()
                .sorted(Comparator.comparing(Comment::getCreatedAt))
                .toList();
    }

    @Transactional
    public Comment addComment(Long taskId, CommentRequest request) {
        Task task = taskService.getById(taskId);
        User author = userService.getById(request.authorId());
        validateUserBelongsToTaskProject(task, author, "Comment author");
        Comment comment = new Comment();
        comment.setContent(ValidationSupport.normalizeRequired(request.content(), "Comment content"));
        comment.setAuthor(author);
        comment.setTask(task);
        commentRepository.save(comment);
        task.getComments().add(comment);
        author.getCommentsAuthored().add(comment);
        return comment;
    }

    @Transactional(readOnly = true)
    public List<Attachment> listAttachments(Long taskId) {
        return taskService.getById(taskId).getAttachments().stream()
                .sorted(Comparator.comparing(Attachment::getUploadedAt))
                .toList();
    }

    @Transactional
    public Attachment addAttachment(Long taskId, AttachmentRequest request) {
        Task task = taskService.getById(taskId);
        User uploadedBy = userService.getById(request.uploadedById());
        validateUserBelongsToTaskProject(task, uploadedBy, "Attachment uploader");
        Attachment attachment = new Attachment();
        attachment.setFileName(ValidationSupport.normalizeRequired(request.fileName(), "Filename"));
        attachment.setMediaType(ValidationSupport.normalizeRequired(request.mediaType(), "Media type"));
        attachment.setStorageReference(ValidationSupport.normalizeRequired(request.storageReference(), "Storage reference"));
        attachment.setUploadedBy(uploadedBy);
        attachment.setTask(task);
        attachmentRepository.save(attachment);
        task.getAttachments().add(attachment);
        uploadedBy.getUploadedAttachments().add(attachment);
        return attachment;
    }

    @Transactional(readOnly = true)
    public List<TaskDependency> listDependencies(Long taskId) {
        return taskService.getById(taskId).getPrerequisites().stream()
                .sorted(Comparator.comparing(dependency -> dependency.getPredecessorTask().getTitle(), String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    @Transactional
    public TaskDependency addDependency(Long taskId, TaskDependencyRequest request) {
        Task task = taskService.getById(taskId);
        Task predecessor = taskService.getById(request.predecessorTaskId());
        if (task.getId().equals(predecessor.getId())) {
            throw new ApiBadRequestException("A task cannot depend on itself");
        }
        if (!task.getProject().getId().equals(predecessor.getProject().getId())) {
            throw new ApiConflictException("Task dependencies must stay within the same project");
        }
        boolean exists = task.getPrerequisites().stream()
                .anyMatch(dependency -> dependency.getPredecessorTask().getId().equals(predecessor.getId()));
        if (exists) {
            throw new ApiConflictException("Task %d already depends on task %d".formatted(taskId, predecessor.getId()));
        }
        TaskDependency dependency = new TaskDependency();
        dependency.setPredecessorTask(predecessor);
        dependency.setSuccessorTask(task);
        taskDependencyRepository.save(dependency);
        task.getPrerequisites().add(dependency);
        predecessor.getDependents().add(dependency);
        return dependency;
    }

    @Transactional
    public void removeDependency(Long taskId, Long predecessorTaskId) {
        Task task = taskService.getById(taskId);
        TaskDependency dependency = task.getPrerequisites().stream()
                .filter(candidate -> candidate.getPredecessorTask().getId().equals(predecessorTaskId))
                .findFirst()
                .orElseThrow(() -> new ApiNotFoundException(
                        "Task %d does not depend on task %d".formatted(taskId, predecessorTaskId)));
        task.getPrerequisites().remove(dependency);
        dependency.getPredecessorTask().getDependents().remove(dependency);
        taskDependencyRepository.delete(dependency);
    }

    private void validateUserBelongsToTaskProject(Task task, User user, String actor) {
        if (!task.getProject().getTeam().getId().equals(user.getTeam().getId())) {
            throw new ApiConflictException(actor + " must belong to the same team as the task project");
        }
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new ApiConflictException(actor + " must be an active user");
        }
        boolean projectMember = task.getProject().getMembers().stream().anyMatch(member -> member.getId().equals(user.getId()));
        if (!projectMember) {
            throw new ApiConflictException(actor + " must be a member of the task project");
        }
    }
}
