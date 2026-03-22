package info.isaksson.erland.sampletracker.api;

import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import java.time.OffsetDateTime;
import java.util.Map;

@Path("/api/health")
@Produces(MediaType.APPLICATION_JSON)
public class HealthResource {

    @GET
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "application", "sample-architecture-browser-backend",
                "timestamp", OffsetDateTime.now().toString()
        );
    }
}
