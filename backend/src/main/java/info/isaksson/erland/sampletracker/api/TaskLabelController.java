package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.LabelResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.TaskCollaborationService;
import jakarta.validation.constraints.Positive;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping(path = "/api/tasks/{taskId}/labels", produces = MediaType.APPLICATION_JSON_VALUE)
public class TaskLabelController {

    private final TaskCollaborationService taskCollaborationService;
    private final ApiMapper apiMapper;

    public TaskLabelController(TaskCollaborationService taskCollaborationService, ApiMapper apiMapper) {
        this.taskCollaborationService = taskCollaborationService;
        this.apiMapper = apiMapper;
    }

    @GetMapping
    public List<LabelResponse> list(@PathVariable("taskId") @Positive Long taskId) {
        return taskCollaborationService.listLabels(taskId).stream().map(apiMapper::toLabelResponse).toList();
    }

    @PostMapping("/{labelId}")
    public LabelResponse assign(@PathVariable("taskId") @Positive Long taskId, @PathVariable("labelId") @Positive Long labelId) {
        return apiMapper.toLabelResponse(taskCollaborationService.assignLabel(taskId, labelId));
    }

    @DeleteMapping("/{labelId}")
    public ResponseEntity<Void> remove(@PathVariable("taskId") @Positive Long taskId, @PathVariable("labelId") @Positive Long labelId) {
        taskCollaborationService.removeLabel(taskId, labelId);
        return ResponseEntity.noContent().build();
    }
}
