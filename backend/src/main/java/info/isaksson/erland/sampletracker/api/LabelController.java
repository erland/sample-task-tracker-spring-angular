package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.LabelRequest;
import info.isaksson.erland.sampletracker.api.dto.LabelResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.LabelService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.net.URI;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping(path = "/api/labels", produces = MediaType.APPLICATION_JSON_VALUE)
public class LabelController {

    private final LabelService labelService;
    private final ApiMapper apiMapper;

    public LabelController(LabelService labelService, ApiMapper apiMapper) {
        this.labelService = labelService;
        this.apiMapper = apiMapper;
    }

    @GetMapping
    public List<LabelResponse> list() {
        return labelService.listAll().stream().map(apiMapper::toLabelResponse).toList();
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<LabelResponse> create(@Valid @RequestBody LabelRequest request) {
        LabelResponse response = apiMapper.toLabelResponse(labelService.create(request));
        return ResponseEntity.created(URI.create("/api/labels/" + response.id())).body(response);
    }
}
