package com.maxspeed.app.persistence.mapper;

import com.maxspeed.app.persistence.dto.ContributionFragmentDto;
import com.maxspeed.app.persistence.model.ContributionFragment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ContributionFragmentMapper {
    @Mapping(target = "wayId", source = "way.idOSM")
    @Mapping(target = "contributionId", source = "contribution.idOSM")
    ContributionFragmentDto toDto(ContributionFragment fragment);

    @Mapping(target = "way.idOSM", source = "wayId")
    @Mapping(target = "contribution.idOSM", source = "contributionId")
    ContributionFragment toEntity(ContributionFragmentDto fragmentDto);
}
