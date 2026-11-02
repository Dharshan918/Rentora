package com.rentora.repository;

import com.rentora.domain.WaitlistEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface WaitlistEntryRepository extends JpaRepository<WaitlistEntry, UUID> {
    long countByProductIdAndCityIgnoreCase(UUID productId, String city);
    long countByCategorySlugAndCityIgnoreCase(String categorySlug, String city);
    Optional<WaitlistEntry> findByProductIdAndUserIdAndCityIgnoreCase(UUID productId, UUID userId, String city);
    Optional<WaitlistEntry> findByProductIdAndEmailIgnoreCaseAndCityIgnoreCase(UUID productId, String email, String city);
}
