package info.isaksson.erland.sampletracker.domain;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "users")
public class User extends BaseEntity {

    @NotBlank
    @Column(nullable = false, unique = true, length = 80)
    private String username;

    @NotBlank
    @Column(name = "display_name", nullable = false, length = 120)
    private String displayName;

    @Email
    @NotBlank
    @Column(nullable = false, unique = true, length = 200)
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private UserStatus status = UserStatus.ACTIVE;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    private Team team;

    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private UserProfile profile;

    @ManyToMany(mappedBy = "members")
    private Set<Project> memberProjects = new LinkedHashSet<>();

    @OneToMany(mappedBy = "assignee")
    private Set<Task> assignedTasks = new LinkedHashSet<>();

    @OneToMany(mappedBy = "author")
    private Set<Comment> commentsAuthored = new LinkedHashSet<>();

    @OneToMany(mappedBy = "uploadedBy")
    private Set<Attachment> uploadedAttachments = new LinkedHashSet<>();

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public UserStatus getStatus() { return status; }
    public void setStatus(UserStatus status) { this.status = status; }
    public Team getTeam() { return team; }
    public void setTeam(Team team) { this.team = team; }
    public UserProfile getProfile() { return profile; }
    public Set<Project> getMemberProjects() { return memberProjects; }
    public Set<Task> getAssignedTasks() { return assignedTasks; }
    public Set<Comment> getCommentsAuthored() { return commentsAuthored; }
    public Set<Attachment> getUploadedAttachments() { return uploadedAttachments; }

    public void setProfile(UserProfile profile) {
        this.profile = profile;
        if (profile != null && profile.getUser() != this) {
            profile.setUser(this);
        }
    }
}
