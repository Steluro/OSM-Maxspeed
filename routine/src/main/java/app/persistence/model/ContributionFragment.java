package app.persistence.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "contribution_fragments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ContributionFragment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "way_id")
    private Way way;

    @ManyToOne(optional = false)
    @JoinColumn(name = "contribution_id")
    private Contribution contribution;

    private Integer oldmaxspeed;

    private Integer newmaxspeed;
}
