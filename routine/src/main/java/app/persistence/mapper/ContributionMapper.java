package com.maxspeed.app.persistence.mapper;

import com.maxspeed.app.persistence.dto.ContributionDto;
import com.maxspeed.app.persistence.model.Contribution;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ContributionMapper {
    ContributionDto toDto(Contribution contribution);

    Contribution toEntity(ContributionDto contributionDto);
}
