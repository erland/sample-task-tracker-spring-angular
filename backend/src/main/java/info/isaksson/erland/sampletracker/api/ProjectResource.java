package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.ProjectRequest;
import info.isaksson.erland.sampletracker.api.dto.ProjectResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.ProjectService;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.net.URI;
import java.util.List;

@Path("/api/projects")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Transactional
public class ProjectResource {

    private final ProjectService projectService;
    private final ApiMapper apiMapper;

    public ProjectResource(ProjectService projectService, ApiMapper apiMapper) {
        this.projectService = projectService;
        this.apiMapper = apiMapper;
    }

    @GET
    public List<ProjectResponse> list() {
        return projectService.listAll().stream().map(apiMapper::toProjectResponse).toList();
    }

    @GET
    @Path("/{id}")
    public ProjectResponse get(@PathParam("id") Long id) {
        return apiMapper.toProjectResponse(projectService.getById(id));
    }

    @POST
    public Response create(@Valid ProjectRequest request) {
        ProjectResponse response = apiMapper.toProjectResponse(projectService.create(request));
        return Response.created(URI.create("/api/projects/" + response.id())).entity(response).build();
    }

    @PUT
    @Path("/{id}")
    public ProjectResponse update(@PathParam("id") Long id, @Valid ProjectRequest request) {
        return apiMapper.toProjectResponse(projectService.update(id, request));
    }
}
