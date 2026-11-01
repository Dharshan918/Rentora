package com.rentora.repository;

import com.rentora.domain.Product;
import com.rentora.domain.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductRepository extends JpaRepository<Product, UUID>, JpaSpecificationExecutor<Product> {
    Optional<Product> findByProductIdAndStatus(UUID productId, ProductStatus status);
    List<Product> findByOwner_UserIdOrderByCreatedAtDesc(UUID ownerId);
    Page<Product> findByStatus(ProductStatus status, Pageable pageable);
    long countByStatus(ProductStatus status);
}
