package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.TaskDependencyRequest;
import info.isaksson.erland.sampletracker.api.dto.TaskDependencyResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.TaskCollaborationService;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.net.URI;
import java.util.List;

@Path("/api/tasks/{taskId}/dependencies")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Transactional
public class TaskDependencyResource {

    private final TaskCollaborationService taskCollaborationService;
    private final ApiMapper apiMapper;

    public TaskDependencyResource(TaskCollaborationService taskCollaborationService, ApiMapper apiMapper) {
        this.taskCollaborationService = taskCollaborationService;
        this.apiMapper = apiMapper;
    }

    @GET
    public List<TaskDependencyResponse> list(@PathParam("taskId") Long taskId) {
        return taskCollaborationService.listDependencies(taskId).stream().map(apiMapper::toTaskDependencyResponse).toList();
    }

    @POST
    public Response create(@PathParam("taskId") Long taskId, @Valid TaskDependencyRequest request) {
        TaskDependencyResponse response = apiMapper.toTaskDependencyResponse(taskCollaborationService.addDependency(taskId, request));
        return Response.created(URI.create("/api/tasks/" + taskId + "/dependencies/" + response.id())).entity(response).build();
    }

    @DELETE
    @Path("/{predecessorTaskId}")
    public Response remove(@PathParam("taskId") Long taskId, @PathParam("predecessorTaskId") Long predecessorTaskId) {
        taskCollaborationService.removeDependency(taskId, predecessorTaskId);
        return Response.noContent().build();
    }
}
