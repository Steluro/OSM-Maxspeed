package com.maxspeed.app.persistence.repository;

import com.maxspeed.app.persistence.model.Node;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NodeRepository extends JpaRepository<Node, Long> {
}
