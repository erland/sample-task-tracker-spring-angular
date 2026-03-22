package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.CommentRequest;
import info.isaksson.erland.sampletracker.api.dto.CommentResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.TaskCollaborationService;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping(path = "/api/tasks/{taskId}/comments", produces = MediaType.APPLICATION_JSON_VALUE)
public class TaskCommentController {

    private final TaskCollaborationService taskCollaborationService;
    private final ApiMapper apiMapper;

    public TaskCommentController(TaskCollaborationService taskCollaborationService, ApiMapper apiMapper) {
        this.taskCollaborationService = taskCollaborationService;
        this.apiMapper = apiMapper;
    }

    @GetMapping
    public List<CommentResponse> list(@PathVariable("taskId") @Positive Long taskId) {
        return taskCollaborationService.listComments(taskId).stream().map(apiMapper::toCommentResponse).toList();
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<CommentResponse> create(@PathVariable("taskId") @Positive Long taskId, @Valid @RequestBody CommentRequest request) {
        CommentResponse response = apiMapper.toCommentResponse(taskCollaborationService.addComment(taskId, request));
        return ResponseEntity.created(URI.create("/api/tasks/" + taskId + "/comments/" + response.id())).body(response);
    }
}
