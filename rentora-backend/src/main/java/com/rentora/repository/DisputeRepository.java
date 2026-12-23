package com.rentora.repository;

import com.rentora.domain.Dispute;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface DisputeRepository extends JpaRepository<Dispute, UUID> {

    @Query("SELECT d FROM Dispute d WHERE d.initiatorId = :userId OR d.respondentId = :userId ORDER BY d.createdAt DESC")
    List<Dispute> findByUserInvolved(@Param("userId") UUID userId);

    List<Dispute> findByBookingId(UUID bookingId);

    List<Dispute> findByStatusOrderByCreatedAtDesc(String status);

    List<Dispute> findAllByOrderByCreatedAtDesc();

    long countByStatus(String status);
}
