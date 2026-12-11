package app.persistence.repository;

import app.persistence.model.ContributionFragment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContributionFragmentRepository extends JpaRepository<ContributionFragment, Long> {
}
