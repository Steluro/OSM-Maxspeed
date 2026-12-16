package com.maxspeed.app.persistence.model;

import com.maxspeed.app.persistence.model.Way;
import com.maxspeed.app.persistence.model.Node;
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
    private com.maxspeed.app.persistence.model.Contribution contribution;

    private Integer oldmaxspeed;

    private Integer newmaxspeed;
}
