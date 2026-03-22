package info.isaksson.erland.sampletracker.api.mapper;

import info.isaksson.erland.sampletracker.api.dto.AttachmentResponse;
import info.isaksson.erland.sampletracker.api.dto.CommentResponse;
import info.isaksson.erland.sampletracker.api.dto.IdNamePair;
import info.isaksson.erland.sampletracker.api.dto.LabelResponse;
import info.isaksson.erland.sampletracker.api.dto.ProjectDetailsDto;
import info.isaksson.erland.sampletracker.api.dto.ProjectResponse;
import info.isaksson.erland.sampletracker.api.dto.TaskDependencyResponse;
import info.isaksson.erland.sampletracker.api.dto.TaskResponse;
import info.isaksson.erland.sampletracker.api.dto.TaskSummaryDto;
import info.isaksson.erland.sampletracker.api.dto.TeamResponse;
import info.isaksson.erland.sampletracker.api.dto.UserProfileDto;
import info.isaksson.erland.sampletracker.api.dto.UserResponse;
import info.isaksson.erland.sampletracker.domain.Attachment;
import info.isaksson.erland.sampletracker.domain.Comment;
import info.isaksson.erland.sampletracker.domain.Label;
import info.isaksson.erland.sampletracker.domain.Project;
import info.isaksson.erland.sampletracker.domain.ProjectDetails;
import info.isaksson.erland.sampletracker.domain.Task;
import info.isaksson.erland.sampletracker.domain.TaskDependency;
import info.isaksson.erland.sampletracker.domain.Team;
import info.isaksson.erland.sampletracker.domain.User;
import info.isaksson.erland.sampletracker.domain.UserProfile;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.Comparator;
import java.util.List;

@ApplicationScoped
public class ApiMapper {

    public TeamResponse toTeamResponse(Team team) {
        return new TeamResponse(
                team.getId(),
                team.getVersion(),
                team.getName(),
                team.getCode(),
                team.getDescription(),
                team.getType(),
                team.getUsers().size(),
                team.getProjects().size()
        );
    }

    public UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getVersion(),
                user.getUsername(),
                user.getEmail(),
                user.getDisplayName(),
                user.getStatus(),
                toIdNamePair(user.getTeam()),
                toUserProfileDto(user.getProfile()),
                user.getMemberProjects().stream()
                        .sorted(Comparator.comparing(Project::getName))
                        .map(this::toIdNamePair)
                        .toList(),
                user.getAssignedTasks().size()
        );
    }

    public ProjectResponse toProjectResponse(Project project) {
        return new ProjectResponse(
                project.getId(),
                project.getVersion(),
                project.getProjectKey(),
                project.getName(),
                project.getSummary(),
                project.getStatus(),
                toIdNamePair(project.getTeam()),
                toProjectDetailsDto(project.getDetails()),
                project.getMembers().stream()
                        .sorted(Comparator.comparing(User::getDisplayName))
                        .map(this::toIdNamePair)
                        .toList(),
                project.getTasks().stream()
                        .sorted(Comparator.comparing(Task::getTitle))
                        .map(this::toTaskSummary)
                        .toList()
        );
    }

    public TaskResponse toTaskResponse(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getVersion(),
                task.getTitle(),
                task.getDescription(),
                task.getPriority(),
                task.getStatus(),
                task.getDueDate(),
                task.getEffortEstimateHours(),
                task.getProject() == null ? null : new IdNamePair(task.getProject().getId(), task.getProject().getName()),
                task.getAssignee() == null ? null : new IdNamePair(task.getAssignee().getId(), task.getAssignee().getDisplayName())
        );
    }

    public TaskSummaryDto toTaskSummary(Task task) {
        return new TaskSummaryDto(
                task.getId(),
                task.getTitle(),
                task.getStatus(),
                task.getPriority(),
                task.getAssignee() == null ? null : new IdNamePair(task.getAssignee().getId(), task.getAssignee().getDisplayName())
        );
    }


    public LabelResponse toLabelResponse(Label label) {
        return new LabelResponse(
                label.getId(),
                label.getVersion(),
                label.getName(),
                label.getColorReference(),
                label.getTasks().size()
        );
    }

    public CommentResponse toCommentResponse(Comment comment) {
        return new CommentResponse(
                comment.getId(),
                comment.getVersion(),
                comment.getContent(),
                comment.getCreatedAt(),
                comment.getAuthor() == null ? null : new IdNamePair(comment.getAuthor().getId(), comment.getAuthor().getDisplayName())
        );
    }

    public AttachmentResponse toAttachmentResponse(Attachment attachment) {
        return new AttachmentResponse(
                attachment.getId(),
                attachment.getVersion(),
                attachment.getFileName(),
                attachment.getMediaType(),
                attachment.getStorageReference(),
                attachment.getUploadedAt(),
                attachment.getUploadedBy() == null ? null : new IdNamePair(attachment.getUploadedBy().getId(), attachment.getUploadedBy().getDisplayName())
        );
    }

    public TaskDependencyResponse toTaskDependencyResponse(TaskDependency dependency) {
        return new TaskDependencyResponse(
                dependency.getId(),
                dependency.getVersion(),
                dependency.getPredecessorTask() == null ? null : new IdNamePair(dependency.getPredecessorTask().getId(), dependency.getPredecessorTask().getTitle()),
                dependency.getSuccessorTask() == null ? null : new IdNamePair(dependency.getSuccessorTask().getId(), dependency.getSuccessorTask().getTitle()),
                dependency.getCreatedAt()
        );
    }

    public ProjectDetailsDto toProjectDetailsDto(ProjectDetails details) {
        if (details == null) {
            return null;
        }
        return new ProjectDetailsDto(
                details.getBusinessGoal(),
                details.getBudgetCode(),
                details.getRiskClassification(),
                details.getTargetDate(),
                details.getNotes()
        );
    }

    public UserProfileDto toUserProfileDto(UserProfile profile) {
        if (profile == null) {
            return null;
        }
        return new UserProfileDto(
                profile.getJobTitle(),
                profile.getLocation(),
                profile.getPhoneNumber(),
                profile.getBio(),
                profile.getAvatarReference()
        );
    }

    public IdNamePair toIdNamePair(Team team) {
        if (team == null) {
            return null;
        }
        return new IdNamePair(team.getId(), team.getName());
    }

    public IdNamePair toIdNamePair(Project project) {
        if (project == null) {
            return null;
        }
        return new IdNamePair(project.getId(), project.getName());
    }

    public IdNamePair toIdNamePair(User user) {
        if (user == null) {
            return null;
        }
        return new IdNamePair(user.getId(), user.getDisplayName());
    }
}
