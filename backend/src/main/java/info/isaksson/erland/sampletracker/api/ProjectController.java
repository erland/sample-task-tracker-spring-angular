package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.ProjectRequest;
import info.isaksson.erland.sampletracker.api.dto.ProjectResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.ProjectService;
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
@RequestMapping(path = "/api/projects", produces = MediaType.APPLICATION_JSON_VALUE)
public class ProjectController {

    private final ProjectService projectService;
    private final ApiMapper apiMapper;

    public ProjectController(ProjectService projectService, ApiMapper apiMapper) {
        this.projectService = projectService;
        this.apiMapper = apiMapper;
    }

    @GetMapping
    public List<ProjectResponse> list() {
        return projectService.listAll().stream().map(apiMapper::toProjectResponse).toList();
    }

    @GetMapping("/{id}")
    public ProjectResponse get(@PathVariable("id") @Positive Long id) {
        return apiMapper.toProjectResponse(projectService.getById(id));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ProjectResponse> create(@Valid @RequestBody ProjectRequest request) {
        ProjectResponse response = apiMapper.toProjectResponse(projectService.create(request));
        return ResponseEntity.created(URI.create("/api/projects/" + response.id())).body(response);
    }

    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ProjectResponse update(@PathVariable("id") @Positive Long id, @Valid @RequestBody ProjectRequest request) {
        return apiMapper.toProjectResponse(projectService.update(id, request));
    }
}
