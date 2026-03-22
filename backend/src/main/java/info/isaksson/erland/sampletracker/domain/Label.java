package info.isaksson.erland.sampletracker.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "labels")
public class Label extends BaseEntity {

    @NotBlank
    @Column(nullable = false, unique = true, length = 80)
    private String name;

    @Column(name = "color_reference", length = 40)
    private String colorReference;

    @ManyToMany(mappedBy = "labels")
    private Set<Task> tasks = new LinkedHashSet<>();

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getColorReference() { return colorReference; }
    public void setColorReference(String colorReference) { this.colorReference = colorReference; }
    public Set<Task> getTasks() { return tasks; }
}
