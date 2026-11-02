package com.rentora.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record CouponResponseDto(
        UUID couponId,
        String code,
        String description,
        String discountType,
        BigDecimal discountValue,
        BigDecimal minCartValue,
        BigDecimal maxDiscount
) {}
