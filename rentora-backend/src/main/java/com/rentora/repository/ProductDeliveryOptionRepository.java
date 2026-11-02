package com.rentora.repository;

import com.rentora.domain.ProductDeliveryOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductDeliveryOptionRepository extends JpaRepository<ProductDeliveryOption, UUID> {
    Optional<ProductDeliveryOption> findByProduct_ProductId(UUID productId);
}
