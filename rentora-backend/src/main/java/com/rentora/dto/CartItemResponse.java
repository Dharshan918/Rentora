package com.rentora.dto;

import java.time.LocalDate;
import java.util.UUID;

public class CartItemResponse {
    private UUID cartItemId;
    private ProductSummaryDto product;
    private ProductVariantDto variant;
    private LocalDate startDate;
    private LocalDate endDate;
    private long rentalDays;
    private boolean damageProtection;
    private PriceQuoteDto quote;

    public CartItemResponse() {}

    public CartItemResponse(UUID cartItemId, ProductSummaryDto product, ProductVariantDto variant, LocalDate startDate, LocalDate endDate, long rentalDays, boolean damageProtection, PriceQuoteDto quote) {
        this.cartItemId = cartItemId;
        this.product = product;
        this.variant = variant;
        this.startDate = startDate;
        this.endDate = endDate;
        this.rentalDays = rentalDays;
        this.damageProtection = damageProtection;
        this.quote = quote;
    }

    public UUID getCartItemId() { return cartItemId; }
    public void setCartItemId(UUID cartItemId) { this.cartItemId = cartItemId; }

    public ProductSummaryDto getProduct() { return product; }
    public void setProduct(ProductSummaryDto product) { this.product = product; }

    public ProductVariantDto getVariant() { return variant; }
    public void setVariant(ProductVariantDto variant) { this.variant = variant; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public long getRentalDays() { return rentalDays; }
    public void setRentalDays(long rentalDays) { this.rentalDays = rentalDays; }

    public boolean isDamageProtection() { return damageProtection; }
    public void setDamageProtection(boolean damageProtection) { this.damageProtection = damageProtection; }

    public PriceQuoteDto getQuote() { return quote; }
    public void setQuote(PriceQuoteDto quote) { this.quote = quote; }
}
