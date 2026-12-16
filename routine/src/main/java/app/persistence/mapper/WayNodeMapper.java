package com.maxspeed.app.persistence.mapper;

import com.maxspeed.app.persistence.dto.WayNodeDto;
import com.maxspeed.app.persistence.model.WayNode;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface WayNodeMapper {
    @Mapping(target = "wayId", source = "way.idOSM")
    @Mapping(target = "nodeId", source = "node.idOSM")
    WayNodeDto toDto(WayNode wayNode);

    @Mapping(target = "way.idOSM", source = "wayId")
    @Mapping(target = "node.idOSM", source = "nodeId")
    WayNode toEntity(WayNodeDto wayNodeDto);
}
