package com.maxspeed.app.persistence.dto;

public record ContributionFragmentDto(
        Long id,
        Long wayId,
        Long contributionId,
        Integer oldmaxspeed,
        Integer newmaxspeed
) {
}
