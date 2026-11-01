package com.rentora.dto;

import com.rentora.domain.BookingStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record BookingSummaryDto(
        UUID bookingId,
        UUID productId,
        String productTitle,
        String productImageUrl,
        UUID renterId,
        String renterName,
        UUID ownerId,
        String ownerName,
        LocalDate startDate,
        LocalDate endDate,
        BigDecimal total,
        String currency,
        BookingStatus status,
        Instant createdAt
) {}
