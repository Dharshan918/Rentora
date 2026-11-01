package com.rentora.repository;

import com.rentora.domain.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WishlistItemRepository extends JpaRepository<WishlistItem, UUID> {
    List<WishlistItem> findByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<WishlistItem> findByUserIdAndProduct_ProductId(UUID userId, UUID productId);
    boolean existsByUserIdAndProduct_ProductId(UUID userId, UUID productId);
    void deleteByUserIdAndProduct_ProductId(UUID userId, UUID productId);
}
