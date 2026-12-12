package com.maxspeed.app.persistence.mapper;

import com.maxspeed.app.persistence.dto.WayDto;
import com.maxspeed.app.persistence.model.Way;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface WayMapper {
    WayDto toDto(Way way);

    Way toEntity(WayDto wayDto);
}
