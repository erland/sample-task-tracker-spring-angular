package info.isaksson.erland.sampletracker.service;

import info.isaksson.erland.sampletracker.api.dto.LabelRequest;
import info.isaksson.erland.sampletracker.api.error.ApiConflictException;
import info.isaksson.erland.sampletracker.domain.Label;
import info.isaksson.erland.sampletracker.repository.LabelRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LabelService {

    private final LabelRepository labelRepository;

    public LabelService(LabelRepository labelRepository) {
        this.labelRepository = labelRepository;
    }

    @Transactional(readOnly = true)
    public List<Label> listAll() {
        return labelRepository.findAllBy().stream()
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
        return labelRepository.save(label);
    }
}
