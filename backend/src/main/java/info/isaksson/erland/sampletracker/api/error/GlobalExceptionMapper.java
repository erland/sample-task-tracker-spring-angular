package info.isaksson.erland.sampletracker.api.error;

import info.isaksson.erland.sampletracker.api.dto.ErrorResponse;
import jakarta.validation.ConstraintViolationException;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;
import java.util.List;

@Provider
public class GlobalExceptionMapper implements ExceptionMapper<Throwable> {

    @Override
    public Response toResponse(Throwable exception) {
        if (exception instanceof ApiNotFoundException ex) {
            return build(Response.Status.NOT_FOUND, "NOT_FOUND", ex.getMessage(), List.of());
        }
        if (exception instanceof ApiConflictException ex) {
            return build(Response.Status.CONFLICT, "CONFLICT", ex.getMessage(), List.of());
        }
        if (exception instanceof ApiBadRequestException ex) {
            return build(Response.Status.BAD_REQUEST, "BAD_REQUEST", ex.getMessage(), List.of());
        }
        if (exception instanceof WebApplicationException ex) {
            String message = ex.getMessage() == null || ex.getMessage().isBlank() ? ex.getResponse().getStatusInfo().getReasonPhrase() : ex.getMessage();
            return build(Response.Status.fromStatusCode(ex.getResponse().getStatus()), "HTTP_ERROR", message, List.of());
        }
        if (exception instanceof ConstraintViolationException ex) {
            List<String> details = ex.getConstraintViolations().stream()
                    .map(violation -> violation.getPropertyPath() + " " + violation.getMessage())
                    .sorted()
                    .toList();
            return build(Response.Status.BAD_REQUEST, "VALIDATION_ERROR", "Request validation failed", details);
        }
        return build(Response.Status.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Unexpected server error", List.of());
    }

    private Response build(Response.Status status, String code, String message, List<String> details) {
        return Response.status(status)
                .type(MediaType.APPLICATION_JSON_TYPE)
                .entity(new ErrorResponse(code, message, details))
                .build();
    }
}
