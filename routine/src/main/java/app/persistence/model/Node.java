package com.maxspeed.app.persistence.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "nodes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Node {

    @Id
    private Long idOSM;

    private Double lat;

    private Double lon;
}
