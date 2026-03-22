package info.isaksson.erland.sampletracker.api;

import info.isaksson.erland.sampletracker.api.dto.UserRequest;
import info.isaksson.erland.sampletracker.api.dto.UserResponse;
import info.isaksson.erland.sampletracker.api.mapper.ApiMapper;
import info.isaksson.erland.sampletracker.service.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.net.URI;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping(path = "/api/users", produces = MediaType.APPLICATION_JSON_VALUE)
public class UserController {

    private final UserService userService;
    private final ApiMapper apiMapper;

    public UserController(UserService userService, ApiMapper apiMapper) {
        this.userService = userService;
        this.apiMapper = apiMapper;
    }

    @GetMapping
    public List<UserResponse> list() {
        return userService.listAll().stream().map(apiMapper::toUserResponse).toList();
    }

    @GetMapping("/{id}")
    public UserResponse get(@PathVariable("id") @Positive Long id) {
        return apiMapper.toUserResponse(userService.getById(id));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<UserResponse> create(@Valid @RequestBody UserRequest request) {
        UserResponse response = apiMapper.toUserResponse(userService.create(request));
        return ResponseEntity.created(URI.create("/api/users/" + response.id())).body(response);
    }

    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public UserResponse update(@PathVariable("id") @Positive Long id, @Valid @RequestBody UserRequest request) {
        return apiMapper.toUserResponse(userService.update(id, request));
    }
}
