package info.isaksson.erland.sampletracker.service;

import info.isaksson.erland.sampletracker.api.dto.ProjectDetailsDto;
import info.isaksson.erland.sampletracker.api.dto.ProjectRequest;
import info.isaksson.erland.sampletracker.api.error.ApiConflictException;
import info.isaksson.erland.sampletracker.api.error.ApiNotFoundException;
import info.isaksson.erland.sampletracker.domain.Project;
import info.isaksson.erland.sampletracker.domain.ProjectDetails;
import info.isaksson.erland.sampletracker.domain.Team;
import info.isaksson.erland.sampletracker.domain.User;
import info.isaksson.erland.sampletracker.domain.UserStatus;
import info.isaksson.erland.sampletracker.repository.ProjectRepository;
import info.isaksson.erland.sampletracker.repository.TeamRepository;
import info.isaksson.erland.sampletracker.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final TeamRepository teamRepository;
    private final UserRepository userRepository;

    public ProjectService(ProjectRepository projectRepository, TeamRepository teamRepository, UserRepository userRepository) {
        this.projectRepository = projectRepository;
        this.teamRepository = teamRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<Project> listAll() {
        return projectRepository.findAllBy().stream()
                .sorted((left, right) -> left.getName().compareToIgnoreCase(right.getName()))
                .toList();
    }

    @Transactional(readOnly = true)
    public Project getById(Long id) {
        return projectRepository.findDetailedById(id)
                .orElseThrow(() -> new ApiNotFoundException("Project %d was not found".formatted(id)));
    }

    @Transactional
    public Project create(ProjectRequest request) {
        String projectKey = ValidationSupport.normalizeUpper(request.projectKey(), "Project key");
        ensureUnique(null, projectKey);
        Project project = new Project();
        apply(project, request, projectKey);
        Project saved = projectRepository.save(project);
        return projectRepository.findDetailedById(saved.getId()).orElse(saved);
    }

    @Transactional
    public Project update(Long id, ProjectRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ApiNotFoundException("Project %d was not found".formatted(id)));
        String projectKey = ValidationSupport.normalizeUpper(request.projectKey(), "Project key");
        ensureUnique(id, projectKey);
        apply(project, request, projectKey);
        projectRepository.save(project);
        return projectRepository.findDetailedById(id)
                .orElseThrow(() -> new ApiNotFoundException("Project %d was not found".formatted(id)));
    }

    private void apply(Project project, ProjectRequest request, String normalizedProjectKey) {
        Team team = teamRepository.findById(request.teamId())
                .orElseThrow(() -> new ApiNotFoundException("Team %d was not found".formatted(request.teamId())));
        project.setProjectKey(normalizedProjectKey);
        project.setName(ValidationSupport.normalizeRequired(request.name(), "Project name"));
        project.setSummary(ValidationSupport.normalizeOptional(request.summary()));
        project.setStatus(request.status());
        project.setTeam(team);

        ProjectDetails details = project.getDetails();
        if (details == null) {
            details = new ProjectDetails();
            project.setDetails(details);
        }
        applyDetails(details, request.details());
        syncMembers(project, team, request.memberIds());
    }

    private void applyDetails(ProjectDetails details, ProjectDetailsDto dto) {
        details.setBusinessGoal(ValidationSupport.normalizeRequired(dto.businessGoal(), "Business goal"));
        details.setBudgetCode(ValidationSupport.normalizeUpper(dto.budgetCode(), "Budget code"));
        details.setRiskClassification(dto.riskClassification());
        details.setTargetDate(dto.targetDate());
        details.setNotes(ValidationSupport.normalizeOptional(dto.notes()));
    }

    private void syncMembers(Project project, Team team, List<Long> memberIds) {
        Set<Long> distinctIds = ValidationSupport.requireDistinct(memberIds, "memberIds");
        Set<User> desiredMembers = new java.util.LinkedHashSet<>();
        for (Long memberId : distinctIds) {
            User user = userRepository.findById(memberId)
                    .orElseThrow(() -> new ApiNotFoundException("User %d was not found".formatted(memberId)));
            if (!user.getTeam().getId().equals(team.getId())) {
                throw new ApiConflictException("Project members must belong to the owning team");
            }
            if (user.getStatus() != UserStatus.ACTIVE) {
                throw new ApiConflictException("Project members must be active users");
            }
            desiredMembers.add(user);
        }
        project.getMembers().stream().filter(existing -> !desiredMembers.contains(existing)).toList().forEach(project::removeMember);
        desiredMembers.stream().filter(candidate -> !project.getMembers().contains(candidate)).forEach(project::addMember);
    }

    private void ensureUnique(Long currentId, String projectKey) {
        projectRepository.findByProjectKey(projectKey)
                .filter(existing -> !existing.getId().equals(currentId))
                .ifPresent(existing -> { throw new ApiConflictException("Project key already exists: " + projectKey); });
    }
}
