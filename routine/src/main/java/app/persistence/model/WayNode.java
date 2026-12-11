package com.maxspeed.app.persistence.model;

import com.maxspeed.app.persistence.model.Way;
import com.maxspeed.app.persistence.model.Node;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "way_nodes",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"way_id", "position"}
        )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class WayNode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "way_id")
    private Way way;

    @ManyToOne(optional = false)
    @JoinColumn(name = "node_id")
    private Node node;

    @Column(nullable = false)
    private Integer position;
}
