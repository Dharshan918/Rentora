package com.rentora.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "product_pricing_tiers")
public class ProductPricingTier {

    @Id
    @Column(name = "tier_id", updatable = false, nullable = false)
    private UUID tierId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "min_days", nullable = false)
    private int minDays;

    @Column(name = "discount_percentage", nullable = false, precision = 5, scale = 2)
    private BigDecimal discountPercentage;

    @Column(name = "tier_label", nullable = false, length = 50)
    private String tierLabel;

    public ProductPricingTier() {
        this.tierId = UUID.randomUUID();
    }

    public ProductPricingTier(Product product, int minDays, BigDecimal discountPercentage, String tierLabel) {
        this.tierId = UUID.randomUUID();
        this.product = product;
        this.minDays = minDays;
        this.discountPercentage = discountPercentage;
        this.tierLabel = tierLabel;
    }

    public UUID getTierId() { return tierId; }
    public void setTierId(UUID tierId) { this.tierId = tierId; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public int getMinDays() { return minDays; }
    public void setMinDays(int minDays) { this.minDays = minDays; }

    public BigDecimal getDiscountPercentage() { return discountPercentage; }
    public void setDiscountPercentage(BigDecimal discountPercentage) { this.discountPercentage = discountPercentage; }

    public String getTierLabel() { return tierLabel; }
    public void setTierLabel(String tierLabel) { this.tierLabel = tierLabel; }
}
