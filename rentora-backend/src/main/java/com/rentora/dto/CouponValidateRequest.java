package com.rentora.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record CouponValidateRequest(
        @NotBlank(message = "Coupon code is required")
        String code,

        @NotNull(message = "Cart amount is required")
        BigDecimal cartAmount
) {}
