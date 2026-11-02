package com.rentora.dto;

import java.math.BigDecimal;

public record CouponApplyResultDto(
        boolean valid,
        String code,
        BigDecimal discountAmount,
        BigDecimal newTotal,
        String message
) {}
