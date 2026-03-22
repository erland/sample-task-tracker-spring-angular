package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.TeamRequest;
import info.isaksson.erland.sampletracker.api.dto.TeamResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.TeamService;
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

@Path("/api/teams")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Transactional
public class TeamResource {

    private final TeamService teamService;
    private final ApiMapper apiMapper;

    public TeamResource(TeamService teamService, ApiMapper apiMapper) {
        this.teamService = teamService;
        this.apiMapper = apiMapper;
    }

    @GET
    public List<TeamResponse> list() {
        return teamService.listAll().stream().map(apiMapper::toTeamResponse).toList();
    }

    @GET
    @Path("/{id}")
    public TeamResponse get(@PathParam("id") Long id) {
        return apiMapper.toTeamResponse(teamService.getById(id));
    }

    @POST
    public Response create(@Valid TeamRequest request) {
        TeamResponse response = apiMapper.toTeamResponse(teamService.create(request));
        return Response.created(URI.create("/api/teams/" + response.id())).entity(response).build();
    }

    @PUT
    @Path("/{id}")
    public TeamResponse update(@PathParam("id") Long id, @Valid TeamRequest request) {
        return apiMapper.toTeamResponse(teamService.update(id, request));
    }
}
