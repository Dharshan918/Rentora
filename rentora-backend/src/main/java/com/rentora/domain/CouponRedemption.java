package com.rentora.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "coupon_redemptions")
public class CouponRedemption {

    @Id
    @Column(name = "redemption_id")
    private UUID redemptionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "coupon_id", nullable = false)
    private Coupon coupon;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "order_id")
    private UUID orderId;

    @Column(name = "discount_applied", nullable = false, precision = 10, scale = 2)
    private BigDecimal discountApplied;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public CouponRedemption() {
        this.redemptionId = UUID.randomUUID();
        this.createdAt = Instant.now();
    }

    public CouponRedemption(Coupon coupon, UUID userId, UUID orderId, BigDecimal discountApplied) {
        this();
        this.coupon = coupon;
        this.userId = userId;
        this.orderId = orderId;
        this.discountApplied = discountApplied;
    }

    public UUID getRedemptionId() { return redemptionId; }
    public Coupon getCoupon() { return coupon; }
    public void setCoupon(Coupon coupon) { this.coupon = coupon; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public UUID getOrderId() { return orderId; }
    public void setOrderId(UUID orderId) { this.orderId = orderId; }

    public BigDecimal getDiscountApplied() { return discountApplied; }
    public void setDiscountApplied(BigDecimal discountApplied) { this.discountApplied = discountApplied; }

    public Instant getCreatedAt() { return createdAt; }
}
