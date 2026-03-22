package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.LabelRequest;
import info.isaksson.erland.sampletracker.api.dto.LabelResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.LabelService;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.net.URI;
import java.util.List;

@Path("/api/labels")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Transactional
public class LabelResource {

    private final LabelService labelService;
    private final ApiMapper apiMapper;

    public LabelResource(LabelService labelService, ApiMapper apiMapper) {
        this.labelService = labelService;
        this.apiMapper = apiMapper;
    }

    @GET
    public List<LabelResponse> list() {
        return labelService.listAll().stream().map(apiMapper::toLabelResponse).toList();
    }

    @POST
    public Response create(@Valid LabelRequest request) {
        LabelResponse response = apiMapper.toLabelResponse(labelService.create(request));
        return Response.created(URI.create("/api/labels/" + response.id())).entity(response).build();
    }
}
