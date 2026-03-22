package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.TaskDependencyRequest;
import info.isaksson.erland.sampletracker.api.dto.TaskDependencyResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.TaskCollaborationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.net.URI;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping(path = "/api/tasks/{taskId}/dependencies", produces = MediaType.APPLICATION_JSON_VALUE)
public class TaskDependencyController {

    private final TaskCollaborationService taskCollaborationService;
    private final ApiMapper apiMapper;

    public TaskDependencyController(TaskCollaborationService taskCollaborationService, ApiMapper apiMapper) {
        this.taskCollaborationService = taskCollaborationService;
        this.apiMapper = apiMapper;
    }

    @GetMapping
    public List<TaskDependencyResponse> list(@PathVariable("taskId") @Positive Long taskId) {
        return taskCollaborationService.listDependencies(taskId).stream().map(apiMapper::toTaskDependencyResponse).toList();
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<TaskDependencyResponse> create(@PathVariable("taskId") @Positive Long taskId, @Valid @RequestBody TaskDependencyRequest request) {
        TaskDependencyResponse response = apiMapper.toTaskDependencyResponse(taskCollaborationService.addDependency(taskId, request));
        return ResponseEntity.created(URI.create("/api/tasks/" + taskId + "/dependencies/" + response.id())).body(response);
    }

    @DeleteMapping("/{predecessorTaskId}")
    public ResponseEntity<Void> remove(
            @PathVariable("taskId") @Positive Long taskId,
            @PathVariable("predecessorTaskId") @Positive Long predecessorTaskId) {
        taskCollaborationService.removeDependency(taskId, predecessorTaskId);
        return ResponseEntity.noContent().build();
    }
}
