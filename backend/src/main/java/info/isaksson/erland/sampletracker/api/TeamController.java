package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.TeamRequest;
import info.isaksson.erland.sampletracker.api.dto.TeamResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.TeamService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.net.URI;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping(path = "/api/teams", produces = MediaType.APPLICATION_JSON_VALUE)
public class TeamController {

    private final TeamService teamService;
    private final ApiMapper apiMapper;

    public TeamController(TeamService teamService, ApiMapper apiMapper) {
        this.teamService = teamService;
        this.apiMapper = apiMapper;
    }

    @GetMapping
    public List<TeamResponse> list() {
        return teamService.listAll().stream().map(apiMapper::toTeamResponse).toList();
    }

    @GetMapping("/{id}")
    public TeamResponse get(@PathVariable("id") @Positive Long id) {
        return apiMapper.toTeamResponse(teamService.getById(id));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<TeamResponse> create(@Valid @RequestBody TeamRequest request) {
        TeamResponse response = apiMapper.toTeamResponse(teamService.create(request));
        return ResponseEntity.created(URI.create("/api/teams/" + response.id())).body(response);
    }

    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public TeamResponse update(@PathVariable("id") @Positive Long id, @Valid @RequestBody TeamRequest request) {
        return apiMapper.toTeamResponse(teamService.update(id, request));
    }
}
