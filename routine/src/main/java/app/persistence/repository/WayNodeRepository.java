package com.maxspeed.app.persistence.repository;

import com.maxspeed.app.persistence.model.WayNode;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WayNodeRepository extends JpaRepository<WayNode, Long> {
}
