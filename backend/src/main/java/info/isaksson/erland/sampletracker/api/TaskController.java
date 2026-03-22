package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.TaskRequest;
import info.isaksson.erland.sampletracker.api.dto.TaskResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.TaskService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping(path = "/api/tasks", produces = MediaType.APPLICATION_JSON_VALUE)
public class TaskController {

    private final TaskService taskService;
    private final ApiMapper apiMapper;

    public TaskController(TaskService taskService, ApiMapper apiMapper) {
        this.taskService = taskService;
        this.apiMapper = apiMapper;
    }

    @GetMapping
    public List<TaskResponse> list(@RequestParam(name = "projectId", required = false) @Positive Long projectId) {
        return taskService.listAll(projectId).stream().map(apiMapper::toTaskResponse).toList();
    }

    @GetMapping("/{id}")
    public TaskResponse get(@PathVariable("id") @Positive Long id) {
        return apiMapper.toTaskResponse(taskService.getById(id));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<TaskResponse> create(@Valid @RequestBody TaskRequest request) {
        TaskResponse response = apiMapper.toTaskResponse(taskService.create(request));
        return ResponseEntity.created(URI.create("/api/tasks/" + response.id())).body(response);
    }

    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public TaskResponse update(@PathVariable("id") @Positive Long id, @Valid @RequestBody TaskRequest request) {
        return apiMapper.toTaskResponse(taskService.update(id, request));
    }
}
