package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.LabelResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.TaskCollaborationService;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.List;

@Path("/api/tasks/{taskId}/labels")
@Produces(MediaType.APPLICATION_JSON)
@Transactional
public class TaskLabelResource {

    private final TaskCollaborationService taskCollaborationService;
    private final ApiMapper apiMapper;

    public TaskLabelResource(TaskCollaborationService taskCollaborationService, ApiMapper apiMapper) {
        this.taskCollaborationService = taskCollaborationService;
        this.apiMapper = apiMapper;
    }

    @GET
    public List<LabelResponse> list(@PathParam("taskId") Long taskId) {
        return taskCollaborationService.listLabels(taskId).stream().map(apiMapper::toLabelResponse).toList();
    }

    @POST
    @Path("/{labelId}")
    public Response assign(@PathParam("taskId") Long taskId, @PathParam("labelId") Long labelId) {
        return Response.ok(apiMapper.toLabelResponse(taskCollaborationService.assignLabel(taskId, labelId))).build();
    }

    @DELETE
    @Path("/{labelId}")
    public Response remove(@PathParam("taskId") Long taskId, @PathParam("labelId") Long labelId) {
        taskCollaborationService.removeLabel(taskId, labelId);
        return Response.noContent().build();
    }
}
