package info.isaksson.erland.sampletracker.service;

import info.isaksson.erland.sampletracker.api.dto.TeamRequest;
import info.isaksson.erland.sampletracker.api.error.ApiConflictException;
import info.isaksson.erland.sampletracker.api.error.ApiNotFoundException;
import info.isaksson.erland.sampletracker.domain.Team;
import info.isaksson.erland.sampletracker.repository.TeamRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import java.util.List;

@ApplicationScoped
public class TeamService {

    private final TeamRepository teamRepository;

    public TeamService(TeamRepository teamRepository) {
        this.teamRepository = teamRepository;
    }

    public List<Team> listAll() {
        return teamRepository.listAll().stream()
                .sorted((left, right) -> left.getName().compareToIgnoreCase(right.getName()))
                .toList();
    }

    public Team getById(Long id) {
        return teamRepository.findByIdOptional(id)
                .orElseThrow(() -> new ApiNotFoundException("Team %d was not found".formatted(id)));
    }

    @Transactional
    public Team create(TeamRequest request) {
        String name = ValidationSupport.normalizeRequired(request.name(), "Team name");
        String code = ValidationSupport.normalizeUpper(request.code(), "Team code");
        ensureUnique(null, name, code);
        Team team = new Team();
        apply(team, request, name, code);
        teamRepository.persist(team);
        return team;
    }

    @Transactional
    public Team update(Long id, TeamRequest request) {
        Team team = getById(id);
        String name = ValidationSupport.normalizeRequired(request.name(), "Team name");
        String code = ValidationSupport.normalizeUpper(request.code(), "Team code");
        ensureUnique(id, name, code);
        apply(team, request, name, code);
        return team;
    }

    private void apply(Team team, TeamRequest request, String normalizedName, String normalizedCode) {
        team.setName(normalizedName);
        team.setCode(normalizedCode);
        team.setDescription(ValidationSupport.normalizeOptional(request.description()));
        team.setType(request.type());
    }

    private void ensureUnique(Long currentId, String name, String code) {
        teamRepository.findByName(name)
                .filter(existing -> !existing.getId().equals(currentId))
                .ifPresent(existing -> { throw new ApiConflictException("Team name already exists: " + name); });
        teamRepository.findByCode(code)
                .filter(existing -> !existing.getId().equals(currentId))
                .ifPresent(existing -> { throw new ApiConflictException("Team code already exists: " + code); });
    }
}
