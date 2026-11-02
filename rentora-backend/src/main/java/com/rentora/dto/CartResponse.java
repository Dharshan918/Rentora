package com.rentora.dto;

import java.math.BigDecimal;
import java.util.List;

public class CartResponse {
    private List<CartItemResponse> items;
    private BigDecimal totalRent;
    private BigDecimal totalDeposit;
    private BigDecimal totalPlatformFee;
    private BigDecimal totalTax;
    private BigDecimal totalDamageProtection;
    private BigDecimal totalPayableNow;
    private BigDecimal totalFinal;
    private String currency;

    public CartResponse() {}

    public CartResponse(List<CartItemResponse> items, BigDecimal totalRent, BigDecimal totalDeposit, BigDecimal totalPlatformFee, BigDecimal totalTax, BigDecimal totalDamageProtection, BigDecimal totalPayableNow, BigDecimal totalFinal, String currency) {
        this.items = items;
        this.totalRent = totalRent;
        this.totalDeposit = totalDeposit;
        this.totalPlatformFee = totalPlatformFee;
        this.totalTax = totalTax;
        this.totalDamageProtection = totalDamageProtection;
        this.totalPayableNow = totalPayableNow;
        this.totalFinal = totalFinal;
        this.currency = currency;
    }

    public List<CartItemResponse> getItems() { return items; }
    public void setItems(List<CartItemResponse> items) { this.items = items; }

    public BigDecimal getTotalRent() { return totalRent; }
    public void setTotalRent(BigDecimal totalRent) { this.totalRent = totalRent; }

    public BigDecimal getTotalDeposit() { return totalDeposit; }
    public void setTotalDeposit(BigDecimal totalDeposit) { this.totalDeposit = totalDeposit; }

    public BigDecimal getTotalPlatformFee() { return totalPlatformFee; }
    public void setTotalPlatformFee(BigDecimal totalPlatformFee) { this.totalPlatformFee = totalPlatformFee; }

    public BigDecimal getTotalTax() { return totalTax; }
    public void setTotalTax(BigDecimal totalTax) { this.totalTax = totalTax; }

    public BigDecimal getTotalDamageProtection() { return totalDamageProtection; }
    public void setTotalDamageProtection(BigDecimal totalDamageProtection) { this.totalDamageProtection = totalDamageProtection; }

    public BigDecimal getTotalPayableNow() { return totalPayableNow; }
    public void setTotalPayableNow(BigDecimal totalPayableNow) { this.totalPayableNow = totalPayableNow; }

    public BigDecimal getTotalFinal() { return totalFinal; }
    public void setTotalFinal(BigDecimal totalFinal) { this.totalFinal = totalFinal; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
}
