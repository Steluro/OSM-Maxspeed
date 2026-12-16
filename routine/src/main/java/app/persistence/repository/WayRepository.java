package com.maxspeed.app.persistence.repository;

import com.maxspeed.app.persistence.model.Way;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WayRepository extends JpaRepository<Way, Long> {
}
