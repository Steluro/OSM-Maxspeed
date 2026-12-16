package com.maxspeed.app.persistence.dto;

import java.time.Instant;

public record ContributionDto(
        Long idOSM,
        Instant createdAt,
        String userId,
        String userName,
        String comment
) {
}
