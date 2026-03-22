package info.isaksson.erland.sampletracker.bootstrap;

import info.isaksson.erland.sampletracker.domain.Attachment;
import info.isaksson.erland.sampletracker.domain.Comment;
import info.isaksson.erland.sampletracker.domain.Label;
import info.isaksson.erland.sampletracker.domain.Project;
import info.isaksson.erland.sampletracker.domain.ProjectDetails;
import info.isaksson.erland.sampletracker.domain.ProjectStatus;
import info.isaksson.erland.sampletracker.domain.RiskClassification;
import info.isaksson.erland.sampletracker.domain.Task;
import info.isaksson.erland.sampletracker.domain.TaskPriority;
import info.isaksson.erland.sampletracker.domain.TaskStatus;
import info.isaksson.erland.sampletracker.domain.Team;
import info.isaksson.erland.sampletracker.domain.TeamType;
import info.isaksson.erland.sampletracker.domain.User;
import info.isaksson.erland.sampletracker.domain.UserProfile;
import info.isaksson.erland.sampletracker.domain.UserStatus;
import info.isaksson.erland.sampletracker.repository.AttachmentRepository;
import info.isaksson.erland.sampletracker.repository.CommentRepository;
import info.isaksson.erland.sampletracker.repository.LabelRepository;
import info.isaksson.erland.sampletracker.repository.ProjectRepository;
import info.isaksson.erland.sampletracker.repository.TeamRepository;
import jakarta.enterprise.event.Observes;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import io.quarkus.runtime.StartupEvent;
import java.time.LocalDate;

import org.springframework.stereotype.Component;

@Component
public class StartupSeedData {

    private final TeamRepository teamRepository;
    private final ProjectRepository projectRepository;
    private final LabelRepository labelRepository;
    private final CommentRepository commentRepository;
    private final AttachmentRepository attachmentRepository;

    public StartupSeedData(
            TeamRepository teamRepository,
            ProjectRepository projectRepository,
            LabelRepository labelRepository,
            CommentRepository commentRepository,
            AttachmentRepository attachmentRepository
    ) {
        this.teamRepository = teamRepository;
        this.projectRepository = projectRepository;
        this.labelRepository = labelRepository;
        this.commentRepository = commentRepository;
        this.attachmentRepository = attachmentRepository;
    }

    @ConfigProperty(name = "sampletracker.seed.enabled", defaultValue = "true")
    boolean seedEnabled;

    @Transactional
    void onStart(@Observes StartupEvent event) {
        if (!seedEnabled || teamRepository.count() > 0) {
            return;
        }

        Team platformTeam = createTeam(
                "Platform Engineering",
                "PLATFORM",
                "Builds and operates the shared delivery platform and tooling.",
                TeamType.PLATFORM
        );
        Team deliveryTeam = createTeam(
                "Digital Delivery",
                "DELIVERY",
                "Owns business-facing product delivery and project coordination.",
                TeamType.DELIVERY
        );
        Team architectureTeam = createTeam(
                "Architecture Enablement",
                "ARCH",
                "Supports solution architecture, governance, and cross-team alignment.",
                TeamType.ENABLING
        );

        User erika = createUser(platformTeam, "erika.lind", "Erika Lind", "erika.lind@example.com", UserStatus.ACTIVE,
                "Platform Lead", "Stockholm", "+46-8-555-0101",
                "Coordinates platform modernization and delivery enablement.", "avatars/erika-lind.png");
        User jonas = createUser(platformTeam, "jonas.berg", "Jonas Berg", "jonas.berg@example.com", UserStatus.ACTIVE,
                "Senior Backend Engineer", "Sundsvall", "+46-60-555-0102",
                "Focuses on Quarkus services, migrations, and integrations.", "avatars/jonas-berg.png");
        User mia = createUser(deliveryTeam, "mia.svensson", "Mia Svensson", "mia.svensson@example.com", UserStatus.ACTIVE,
                "Project Manager", "Gothenburg", "+46-31-555-0103",
                "Runs portfolio cadence and delivery planning.", "avatars/mia-svensson.png");
        User ali = createUser(deliveryTeam, "ali.hassan", "Ali Hassan", "ali.hassan@example.com", UserStatus.ACTIVE,
                "Frontend Engineer", "Malmö", "+46-40-555-0104",
                "Builds the React experience and shared UI patterns.", "avatars/ali-hassan.png");
        User sofia = createUser(architectureTeam, "sofia.nyberg", "Sofia Nyberg", "sofia.nyberg@example.com", UserStatus.ACTIVE,
                "Enterprise Architect", "Stockholm", "+46-8-555-0105",
                "Maps systems, dependencies, and governance needs.", "avatars/sofia-nyberg.png");
        User lars = createUser(architectureTeam, "lars.ek", "Lars Ek", "lars.ek@example.com", UserStatus.INACTIVE,
                "Domain Analyst", "Uppsala", "+46-18-555-0106",
                "Previously documented operational flows and domain concepts.", "avatars/lars-ek.png");

        Project browserProject = createProject(
                deliveryTeam,
                "ST-ARCH-BROWSER",
                "Architecture Browser",
                "A browser for exploring teams, users, projects, and task relationships.",
                ProjectStatus.IN_PROGRESS,
                "Provide a navigable architecture-oriented view across delivery artifacts.",
                "BUD-2026-101",
                RiskClassification.MEDIUM,
                "Used as the main demo project for the sample tracker."
        );
        browserProject.addMember(mia);
        browserProject.addMember(ali);
        browserProject.addMember(sofia);

        Project platformProject = createProject(
                platformTeam,
                "ST-OPS-CORE",
                "Operations Core Refresh",
                "Refresh backend platform foundations, migrations, and runtime setup.",
                ProjectStatus.PLANNING,
                "Stabilize the platform baseline for future service growth.",
                "BUD-2026-115",
                RiskClassification.HIGH,
                "Pre-delivery planning is underway with architecture support."
        );
        platformProject.addMember(erika);
        platformProject.addMember(jonas);
        platformProject.addMember(sofia);

        Project governanceProject = createProject(
                architectureTeam,
                "ST-GOV-MAP",
                "Governance Mapping",
                "Capture governance touchpoints, standards, and review flows.",
                ProjectStatus.ON_HOLD,
                "Create a clear baseline for architecture governance ownership.",
                "BUD-2026-132",
                RiskClassification.LOW,
                "Waiting for updated steering input before resuming active work."
        );
        governanceProject.addMember(sofia);
        governanceProject.addMember(lars);
        governanceProject.addMember(mia);

        Task browserSkeleton = createTask(browserProject,
                "Create baseline project skeleton",
                "Initialize backend, frontend, Docker, and docs so the sample app runs end-to-end.",
                TaskPriority.HIGH,
                TaskStatus.DONE,
                LocalDate.now().plusDays(7),
                12,
                ali);
        Task browserApi = createTask(browserProject,
                "Add REST API for baseline entities",
                "Expose teams, users, projects, and tasks through stable DTO-based endpoints.",
                TaskPriority.HIGH,
                TaskStatus.IN_PROGRESS,
                LocalDate.now().plusDays(14),
                20,
                jonas);
        Task browserSeed = createTask(browserProject,
                "Prepare seeded demo dataset",
                "Populate meaningful startup data so the app is useful immediately after launch.",
                TaskPriority.MEDIUM,
                TaskStatus.TODO,
                LocalDate.now().plusDays(21),
                8,
                mia);

        Task platformMigration = createTask(platformProject,
                "Define migration ownership",
                "Clarify who approves Flyway changes and how validation is handled across environments.",
                TaskPriority.MEDIUM,
                TaskStatus.TODO,
                LocalDate.now().plusDays(10),
                6,
                erika);
        Task platformRuntime = createTask(platformProject,
                "Review PostgreSQL runtime defaults",
                "Check local and containerized runtime defaults for datasource settings and ports.",
                TaskPriority.MEDIUM,
                TaskStatus.TODO,
                LocalDate.now().plusDays(18),
                10,
                jonas);

        Task governanceReview = createTask(governanceProject,
                "Document review checkpoints",
                "Describe architecture review checkpoints for delivery initiatives and platform changes.",
                TaskPriority.LOW,
                TaskStatus.BLOCKED,
                LocalDate.now().plusDays(28),
                5,
                sofia);
        Task governanceStakeholders = createTask(governanceProject,
                "Catalog stakeholder roles",
                "Map key stakeholders, their teams, and review responsibilities.",
                TaskPriority.MEDIUM,
                TaskStatus.TODO,
                LocalDate.now().plusDays(35),
                7,
                lars);

        Label backend = createLabel("backend", "blue");
        Label architecture = createLabel("architecture", "purple");
        Label urgent = createLabel("urgent", "red");
        Label data = createLabel("data", "green");

        browserApi.addLabel(backend);
        browserApi.addLabel(architecture);
        browserSeed.addLabel(data);
        platformMigration.addLabel(architecture);
        platformRuntime.addLabel(backend);
        governanceReview.addLabel(architecture);
        governanceStakeholders.addLabel(urgent);

        addComment(browserApi, jonas, "DTO mapping is in place; remaining work is around validation and error behavior.");
        addComment(browserSeed, mia, "Once this is seeded at startup, the frontend demos become much easier to follow.");
        addComment(platformMigration, erika, "Migration ownership needs a lightweight review path before more schema changes land.");

        addAttachment(browserApi, jonas, "api-contract-notes.md", "text/markdown", "seed://attachments/api-contract-notes.md");
        addAttachment(governanceReview, sofia, "review-checkpoints.pdf", "application/pdf", "seed://attachments/review-checkpoints.pdf");

        browserApi.addDependencyOn(browserSkeleton);
        browserSeed.addDependencyOn(browserApi);
        platformRuntime.addDependencyOn(platformMigration);
        governanceStakeholders.addDependencyOn(governanceReview);
    }

    private Team createTeam(String name, String code, String description, TeamType type) {
        Team team = new Team();
        team.setName(name);
        team.setCode(code);
        team.setDescription(description);
        team.setType(type);
        teamRepository.persist(team);
        return team;
    }

    private User createUser(
            Team team,
            String username,
            String displayName,
            String email,
            UserStatus status,
            String jobTitle,
            String location,
            String phoneNumber,
            String bio,
            String avatarReference
    ) {
        User user = new User();
        user.setUsername(username);
        user.setDisplayName(displayName);
        user.setEmail(email);
        user.setStatus(status);
        team.addUser(user);

        UserProfile profile = new UserProfile();
        profile.setJobTitle(jobTitle);
        profile.setLocation(location);
        profile.setPhoneNumber(phoneNumber);
        profile.setBio(bio);
        profile.setAvatarReference(avatarReference);
        user.setProfile(profile);
        return user;
    }

    private Project createProject(
            Team team,
            String projectKey,
            String name,
            String summary,
            ProjectStatus status,
            String businessGoal,
            String budgetCode,
            RiskClassification riskClassification,
            String notes
    ) {
        Project project = new Project();
        project.setProjectKey(projectKey);
        project.setName(name);
        project.setSummary(summary);
        project.setStatus(status);
        team.addProject(project);

        ProjectDetails details = new ProjectDetails();
        details.setBusinessGoal(businessGoal);
        details.setBudgetCode(budgetCode);
        details.setRiskClassification(riskClassification);
        details.setNotes(notes);
        project.setDetails(details);
        return project;
    }

    private Task createTask(
            Project project,
            String title,
            String description,
            TaskPriority priority,
            TaskStatus status,
            LocalDate dueDate,
            Integer effortEstimateHours,
            User assignee
    ) {
        Task task = new Task();
        task.setTitle(title);
        task.setDescription(description);
        task.setPriority(priority);
        task.setStatus(status);
        task.setDueDate(dueDate);
        task.setEffortEstimateHours(effortEstimateHours);
        task.setAssignee(assignee);
        project.addTask(task);
        return task;
    }

    private Label createLabel(String name, String colorReference) {
        Label label = new Label();
        label.setName(name);
        label.setColorReference(colorReference);
        labelRepository.persist(label);
        return label;
    }

    private void addComment(Task task, User author, String content) {
        Comment comment = new Comment();
        comment.setAuthor(author);
        comment.setContent(content);
        task.addComment(comment);
    }

    private void addAttachment(Task task, User uploadedBy, String fileName, String mediaType, String storageReference) {
        Attachment attachment = new Attachment();
        attachment.setUploadedBy(uploadedBy);
        attachment.setFileName(fileName);
        attachment.setMediaType(mediaType);
        attachment.setStorageReference(storageReference);
        task.addAttachment(attachment);
    }
}
