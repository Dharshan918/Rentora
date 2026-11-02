package com.rentora.repository;

import com.rentora.domain.KycVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface KycVerificationRepository extends JpaRepository<KycVerification, UUID> {
    Optional<KycVerification> findTopByUserIdOrderByCreatedAtDesc(UUID userId);
    List<KycVerification> findByStatusOrderByCreatedAtAsc(String status);
}
