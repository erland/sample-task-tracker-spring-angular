package info.isaksson.erland.sampletracker.service;

import info.isaksson.erland.sampletracker.api.dto.LabelRequest;
import info.isaksson.erland.sampletracker.api.error.ApiConflictException;
import info.isaksson.erland.sampletracker.domain.Label;
import info.isaksson.erland.sampletracker.repository.LabelRepository;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import java.util.List;

@Service
public class LabelService {

    private final LabelRepository labelRepository;

    public LabelService(LabelRepository labelRepository) {
        this.labelRepository = labelRepository;
    }

    public List<Label> findAll() {
        return labelRepository.findAll().stream()
                .sorted((left, right) -> left.getName().compareToIgnoreCase(right.getName()))
                .toList();
    }

    @Transactional
    public Label create(LabelRequest request) {
        String name = ValidationSupport.normalizeRequired(request.name(), "Label name");
        labelRepository.findByNameIgnoreCase(name)
                .ifPresent(existing -> { throw new ApiConflictException("Label name already exists: " + name); });
        Label label = new Label();
        label.setName(name);
        label.setColorReference(ValidationSupport.normalizeOptional(request.colorReference()));
        labelRepository.save(label);
        return label;
    }
}
