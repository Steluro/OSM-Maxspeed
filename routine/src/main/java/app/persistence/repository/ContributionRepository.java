package com.maxspeed.app.persistence.repository;

import com.maxspeed.app.persistence.model.Contribution;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContributionRepository extends JpaRepository<Contribution, Long> {
}
