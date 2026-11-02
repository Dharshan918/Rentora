package com.rentora.repository;

import com.rentora.domain.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, UUID> {
    List<CartItem> findByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<CartItem> findByCartItemIdAndUserId(UUID cartItemId, UUID userId);
    void deleteByUserId(UUID userId);
}
