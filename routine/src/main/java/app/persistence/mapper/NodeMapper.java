package com.maxspeed.app.persistence.mapper;

import com.maxspeed.app.persistence.dto.NodeDto;
import com.maxspeed.app.persistence.model.Node;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface NodeMapper {
    NodeDto toDto(Node node);

    Node toEntity(NodeDto nodeDto);
}
