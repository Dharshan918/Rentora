package com.rentora.repository;

import com.rentora.domain.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, UUID> {
    List<ProductImage> findByProduct_ProductIdOrderByDisplayOrderAsc(UUID productId);
    Optional<ProductImage> findByImageIdAndProduct_ProductId(UUID imageId, UUID productId);
    void deleteByProduct_ProductIdAndImageId(UUID productId, UUID imageId);
}
