package com.rentora.dto;

import java.math.BigDecimal;
import java.util.UUID;

public class ProductPricingTierDto {
    private UUID tierId;
    private UUID productId;
    private int minDays;
    private BigDecimal discountPercentage;
    private String tierLabel;

    public ProductPricingTierDto() {}

    public ProductPricingTierDto(UUID tierId, UUID productId, int minDays, BigDecimal discountPercentage, String tierLabel) {
        this.tierId = tierId;
        this.productId = productId;
        this.minDays = minDays;
        this.discountPercentage = discountPercentage;
        this.tierLabel = tierLabel;
    }

    public UUID getTierId() { return tierId; }
    public void setTierId(UUID tierId) { this.tierId = tierId; }

    public UUID getProductId() { return productId; }
    public void setProductId(UUID productId) { this.productId = productId; }

    public int getMinDays() { return minDays; }
    public void setMinDays(int minDays) { this.minDays = minDays; }

    public BigDecimal getDiscountPercentage() { return discountPercentage; }
    public void setDiscountPercentage(BigDecimal discountPercentage) { this.discountPercentage = discountPercentage; }

    public String getTierLabel() { return tierLabel; }
    public void setTierLabel(String tierLabel) { this.tierLabel = tierLabel; }
}
