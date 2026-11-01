package com.rentora.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record PriceQuoteDto(
        UUID productId,
        LocalDate startDate,
        LocalDate endDate,
        long rentalDays,
        BigDecimal dailyPrice,
        BigDecimal rentalAmount,
        BigDecimal deposit,
        BigDecimal platformFee,
        BigDecimal tax,
        BigDecimal total,
        String currency
) {}
