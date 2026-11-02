package com.rentora.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.UUID;

public record PriceQuoteRequest(
        @NotNull(message = "Product ID is required")
        UUID productId,

        @NotNull(message = "Start date is required")
        @FutureOrPresent(message = "Start date cannot be in the past")
        LocalDate startDate,

        @NotNull(message = "End date is required")
        LocalDate endDate,

        UUID variantId,

        Boolean damageProtection
) {
    public PriceQuoteRequest(UUID productId, LocalDate startDate, LocalDate endDate) {
        this(productId, startDate, endDate, null, false);
    }
}
