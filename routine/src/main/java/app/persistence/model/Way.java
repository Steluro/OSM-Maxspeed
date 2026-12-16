package com.maxspeed.app.persistence.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "ways")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Way {

    @Id
    private Long idOSM;

    private Instant createdAt;

    private String highway;

    private Integer maxspeed;

    private String name;
}
