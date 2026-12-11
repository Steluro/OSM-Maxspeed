package app.persistence.repository;

import app.persistence.model.WayNode;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WayNodeRepository extends JpaRepository<WayNode, Long> {
}
