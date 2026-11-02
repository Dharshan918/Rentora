package com.rentora.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "cart_items")
public class CartItem {

    @Id
    @Column(name = "cart_item_id", updatable = false, nullable = false)
    private UUID cartItemId;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "variant_id")
    private UUID variantId;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "damage_protection", nullable = false)
    private boolean damageProtection;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public CartItem() {
        this.cartItemId = UUID.randomUUID();
        this.createdAt = Instant.now();
        this.damageProtection = false;
    }

    public CartItem(UUID userId, Product product, UUID variantId, LocalDate startDate, LocalDate endDate, boolean damageProtection) {
        this.cartItemId = UUID.randomUUID();
        this.userId = userId;
        this.product = product;
        this.variantId = variantId;
        this.startDate = startDate;
        this.endDate = endDate;
        this.damageProtection = damageProtection;
        this.createdAt = Instant.now();
    }

    public UUID getCartItemId() { return cartItemId; }
    public void setCartItemId(UUID cartItemId) { this.cartItemId = cartItemId; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public UUID getVariantId() { return variantId; }
    public void setVariantId(UUID variantId) { this.variantId = variantId; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public boolean isDamageProtection() { return damageProtection; }
    public void setDamageProtection(boolean damageProtection) { this.damageProtection = damageProtection; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
