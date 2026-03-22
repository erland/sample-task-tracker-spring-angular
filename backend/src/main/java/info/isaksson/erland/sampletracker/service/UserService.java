package info.isaksson.erland.sampletracker.service;

import info.isaksson.erland.sampletracker.api.dto.UserProfileDto;
import info.isaksson.erland.sampletracker.api.dto.UserRequest;
import info.isaksson.erland.sampletracker.api.error.ApiConflictException;
import info.isaksson.erland.sampletracker.api.error.ApiNotFoundException;
import info.isaksson.erland.sampletracker.domain.Team;
import info.isaksson.erland.sampletracker.domain.User;
import info.isaksson.erland.sampletracker.domain.UserProfile;
import info.isaksson.erland.sampletracker.repository.TeamRepository;
import info.isaksson.erland.sampletracker.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final TeamRepository teamRepository;

    public UserService(UserRepository userRepository, TeamRepository teamRepository) {
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
    }

    @Transactional(readOnly = true)
    public List<User> listAll() {
        return userRepository.findAllBy().stream()
                .sorted((left, right) -> left.getDisplayName().compareToIgnoreCase(right.getDisplayName()))
                .toList();
    }

    @Transactional(readOnly = true)
    public User getById(Long id) {
        return userRepository.findDetailedById(id)
                .orElseThrow(() -> new ApiNotFoundException("User %d was not found".formatted(id)));
    }

    @Transactional
    public User create(UserRequest request) {
        String username = ValidationSupport.normalizeLower(request.username(), "Username");
        String email = ValidationSupport.normalizeLower(request.email(), "Email");
        ensureUnique(null, username, email);
        User user = new User();
        apply(user, request, username, email);
        User saved = userRepository.save(user);
        return userRepository.findDetailedById(saved.getId()).orElse(saved);
    }

    @Transactional
    public User update(Long id, UserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiNotFoundException("User %d was not found".formatted(id)));
        String username = ValidationSupport.normalizeLower(request.username(), "Username");
        String email = ValidationSupport.normalizeLower(request.email(), "Email");
        ensureUnique(id, username, email);
        apply(user, request, username, email);
        userRepository.save(user);
        return userRepository.findDetailedById(id)
                .orElseThrow(() -> new ApiNotFoundException("User %d was not found".formatted(id)));
    }

    private void apply(User user, UserRequest request, String normalizedUsername, String normalizedEmail) {
        Team team = teamRepository.findById(request.teamId())
                .orElseThrow(() -> new ApiNotFoundException("Team %d was not found".formatted(request.teamId())));
        user.setUsername(normalizedUsername);
        user.setEmail(normalizedEmail);
        user.setDisplayName(ValidationSupport.normalizeRequired(request.displayName(), "Display name"));
        user.setStatus(request.status());
        user.setTeam(team);
        UserProfile profile = user.getProfile();
        if (profile == null) {
            profile = new UserProfile();
            user.setProfile(profile);
        }
        applyProfile(profile, request.profile());
    }

    private void applyProfile(UserProfile profile, UserProfileDto dto) {
        if (dto == null) {
            profile.setJobTitle(null);
            profile.setLocation(null);
            profile.setPhoneNumber(null);
            profile.setBio(null);
            profile.setAvatarReference(null);
            return;
        }
        profile.setJobTitle(ValidationSupport.normalizeOptional(dto.jobTitle()));
        profile.setLocation(ValidationSupport.normalizeOptional(dto.location()));
        profile.setPhoneNumber(ValidationSupport.normalizeOptional(dto.phoneNumber()));
        profile.setBio(ValidationSupport.normalizeOptional(dto.bio()));
        profile.setAvatarReference(ValidationSupport.normalizeOptional(dto.avatarReference()));
    }

    private void ensureUnique(Long currentId, String username, String email) {
        userRepository.findByUsername(username)
                .filter(existing -> !existing.getId().equals(currentId))
                .ifPresent(existing -> { throw new ApiConflictException("Username already exists: " + username); });
        userRepository.findByEmail(email)
                .filter(existing -> !existing.getId().equals(currentId))
                .ifPresent(existing -> { throw new ApiConflictException("Email already exists: " + email); });
    }
}
