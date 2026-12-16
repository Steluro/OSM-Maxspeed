package com.maxspeed.app.persistence.dto;

import java.time.Instant;

public record WayDto(
        Long idOSM,
        Instant createdAt,
        String highway,
        Integer maxspeed,
        String name
) {
}
