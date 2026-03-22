package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.AttachmentRequest;
import info.isaksson.erland.sampletracker.api.dto.AttachmentResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.TaskCollaborationService;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.net.URI;
import java.util.List;

@Path("/api/tasks/{taskId}/attachments")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Transactional
public class TaskAttachmentResource {

    private final TaskCollaborationService taskCollaborationService;
    private final ApiMapper apiMapper;

    public TaskAttachmentResource(TaskCollaborationService taskCollaborationService, ApiMapper apiMapper) {
        this.taskCollaborationService = taskCollaborationService;
        this.apiMapper = apiMapper;
    }

    @GET
    public List<AttachmentResponse> list(@PathParam("taskId") Long taskId) {
        return taskCollaborationService.listAttachments(taskId).stream().map(apiMapper::toAttachmentResponse).toList();
    }

    @POST
    public Response create(@PathParam("taskId") Long taskId, @Valid AttachmentRequest request) {
        AttachmentResponse response = apiMapper.toAttachmentResponse(taskCollaborationService.addAttachment(taskId, request));
        return Response.created(URI.create("/api/tasks/" + taskId + "/attachments/" + response.id())).entity(response).build();
    }
}
