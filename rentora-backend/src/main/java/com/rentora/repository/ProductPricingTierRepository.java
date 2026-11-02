package com.rentora.repository;

import com.rentora.domain.ProductPricingTier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProductPricingTierRepository extends JpaRepository<ProductPricingTier, UUID> {
    List<ProductPricingTier> findByProduct_ProductIdOrderByMinDaysAsc(UUID productId);
}
