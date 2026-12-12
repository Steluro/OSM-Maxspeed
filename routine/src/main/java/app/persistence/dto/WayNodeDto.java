package com.maxspeed.app.persistence.dto;

public record WayNodeDto(
        Long id,
        Long wayId,
        Long nodeId,
        Integer position
) {
}
