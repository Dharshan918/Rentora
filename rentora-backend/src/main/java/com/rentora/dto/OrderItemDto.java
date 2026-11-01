package com.rentora.dto;

import java.math.BigDecimal;
import java.util.UUID;

public class OrderItemDto {
    private UUID orderItemId;
    private UUID bookingId;
    private UUID productId;
    private String productTitle;
    private String primaryImageUrl;
    private BigDecimal dailyPrice;
    private int tenureDays;
    private BigDecimal rentAmount;
    private BigDecimal depositAmount;

    public OrderItemDto() {}

    public UUID getOrderItemId() { return orderItemId; }
    public void setOrderItemId(UUID orderItemId) { this.orderItemId = orderItemId; }

    public UUID getBookingId() { return bookingId; }
    public void setBookingId(UUID bookingId) { this.bookingId = bookingId; }

    public UUID getProductId() { return productId; }
    public void setProductId(UUID productId) { this.productId = productId; }

    public String getProductTitle() { return productTitle; }
    public void setProductTitle(String productTitle) { this.productTitle = productTitle; }

    public String getPrimaryImageUrl() { return primaryImageUrl; }
    public void setPrimaryImageUrl(String primaryImageUrl) { this.primaryImageUrl = primaryImageUrl; }

    public BigDecimal getDailyPrice() { return dailyPrice; }
    public void setDailyPrice(BigDecimal dailyPrice) { this.dailyPrice = dailyPrice; }

    public int getTenureDays() { return tenureDays; }
    public void setTenureDays(int tenureDays) { this.tenureDays = tenureDays; }

    public BigDecimal getRentAmount() { return rentAmount; }
    public void setRentAmount(BigDecimal rentAmount) { this.rentAmount = rentAmount; }

    public BigDecimal getDepositAmount() { return depositAmount; }
    public void setDepositAmount(BigDecimal depositAmount) { this.depositAmount = depositAmount; }
}
