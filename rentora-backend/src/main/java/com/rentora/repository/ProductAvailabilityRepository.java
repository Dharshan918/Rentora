package com.rentora.repository;

import com.rentora.domain.ProductAvailability;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface ProductAvailabilityRepository extends JpaRepository<ProductAvailability, UUID> {
    List<ProductAvailability> findByProduct_ProductIdOrderByStartDateAsc(UUID productId);

    @Query("SELECT a FROM ProductAvailability a WHERE a.product.productId = :productId AND a.endDate >= :from AND a.startDate <= :to ORDER BY a.startDate ASC")
    List<ProductAvailability> findBlockedRanges(
            @Param("productId") UUID productId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to
    );

    void deleteByProduct_ProductId(UUID productId);
}
