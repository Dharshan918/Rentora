package com.rentora.dto;

import java.math.BigDecimal;
import java.util.UUID;

public class ProductVariantDto {
    private UUID variantId;
    private UUID productId;
    private String variantName;
    private BigDecimal dailyPrice;
    private BigDecimal deposit;
    private String description;
    private int displayOrder;

    public ProductVariantDto() {}

    public ProductVariantDto(UUID variantId, UUID productId, String variantName, BigDecimal dailyPrice, BigDecimal deposit, String description, int displayOrder) {
        this.variantId = variantId;
        this.productId = productId;
        this.variantName = variantName;
        this.dailyPrice = dailyPrice;
        this.deposit = deposit;
        this.description = description;
        this.displayOrder = displayOrder;
    }

    public UUID getVariantId() { return variantId; }
    public void setVariantId(UUID variantId) { this.variantId = variantId; }

    public UUID getProductId() { return productId; }
    public void setProductId(UUID productId) { this.productId = productId; }

    public String getVariantName() { return variantName; }
    public void setVariantName(String variantName) { this.variantName = variantName; }

    public BigDecimal getDailyPrice() { return dailyPrice; }
    public void setDailyPrice(BigDecimal dailyPrice) { this.dailyPrice = dailyPrice; }

    public BigDecimal getDeposit() { return deposit; }
    public void setDeposit(BigDecimal deposit) { this.deposit = deposit; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
}
