package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.TaskRequest;
import info.isaksson.erland.sampletracker.api.dto.TaskResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.TaskService;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.net.URI;
import java.util.List;

@Path("/api/tasks")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Transactional
public class TaskResource {

    private final TaskService taskService;
    private final ApiMapper apiMapper;

    public TaskResource(TaskService taskService, ApiMapper apiMapper) {
        this.taskService = taskService;
        this.apiMapper = apiMapper;
    }

    @GET
    public List<TaskResponse> list(@QueryParam("projectId") Long projectId) {
        return taskService.listAll(projectId).stream().map(apiMapper::toTaskResponse).toList();
    }

    @GET
    @Path("/{id}")
    public TaskResponse get(@PathParam("id") Long id) {
        return apiMapper.toTaskResponse(taskService.getById(id));
    }

    @POST
    public Response create(@Valid TaskRequest request) {
        TaskResponse response = apiMapper.toTaskResponse(taskService.create(request));
        return Response.created(URI.create("/api/tasks/" + response.id())).entity(response).build();
    }

    @PUT
    @Path("/{id}")
    public TaskResponse update(@PathParam("id") Long id, @Valid TaskRequest request) {
        return apiMapper.toTaskResponse(taskService.update(id, request));
    }
}
