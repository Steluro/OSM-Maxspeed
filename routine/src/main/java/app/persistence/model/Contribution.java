package com.maxspeed.app.persistence.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "contributions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Contribution {

    @Id
    private Long idOSM;

    private Instant createdAt;

    private String userId;

    private String userName;

    private String comment;
}