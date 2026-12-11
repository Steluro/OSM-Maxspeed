package app.persistence.repository;

import app.persistence.model.Way;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WayRepository extends JpaRepository<Way, Long> {
}
