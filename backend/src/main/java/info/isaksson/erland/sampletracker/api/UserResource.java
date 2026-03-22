package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.UserRequest;
import info.isaksson.erland.sampletracker.api.dto.UserResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.UserService;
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

@Path("/api/users")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Transactional
public class UserResource {

    private final UserService userService;
    private final ApiMapper apiMapper;

    public UserResource(UserService userService, ApiMapper apiMapper) {
        this.userService = userService;
        this.apiMapper = apiMapper;
    }

    @GET
    public List<UserResponse> list() {
        return userService.listAll().stream().map(apiMapper::toUserResponse).toList();
    }

    @GET
    @Path("/{id}")
    public UserResponse get(@PathParam("id") Long id) {
        return apiMapper.toUserResponse(userService.getById(id));
    }

    @POST
    public Response create(@Valid UserRequest request) {
        UserResponse response = apiMapper.toUserResponse(userService.create(request));
        return Response.created(URI.create("/api/users/" + response.id())).entity(response).build();
    }

    @PUT
    @Path("/{id}")
    public UserResponse update(@PathParam("id") Long id, @Valid UserRequest request) {
        return apiMapper.toUserResponse(userService.update(id, request));
    }
}
