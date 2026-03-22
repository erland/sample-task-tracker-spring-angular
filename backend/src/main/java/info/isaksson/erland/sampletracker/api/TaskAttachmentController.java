package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.AttachmentRequest;
import info.isaksson.erland.sampletracker.api.dto.AttachmentResponse;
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
@RequestMapping(path = "/api/tasks/{taskId}/attachments", produces = MediaType.APPLICATION_JSON_VALUE)
public class TaskAttachmentController {

    private final TaskCollaborationService taskCollaborationService;
    private final ApiMapper apiMapper;

    public TaskAttachmentController(TaskCollaborationService taskCollaborationService, ApiMapper apiMapper) {
        this.taskCollaborationService = taskCollaborationService;
        this.apiMapper = apiMapper;
    }

    @GetMapping
    public List<AttachmentResponse> list(@PathVariable("taskId") @Positive Long taskId) {
        return taskCollaborationService.listAttachments(taskId).stream().map(apiMapper::toAttachmentResponse).toList();
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<AttachmentResponse> create(@PathVariable("taskId") @Positive Long taskId, @Valid @RequestBody AttachmentRequest request) {
        AttachmentResponse response = apiMapper.toAttachmentResponse(taskCollaborationService.addAttachment(taskId, request));
        return ResponseEntity.created(URI.create("/api/tasks/" + taskId + "/attachments/" + response.id())).body(response);
    }
}
