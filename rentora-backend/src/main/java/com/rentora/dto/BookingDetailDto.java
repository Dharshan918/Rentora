package com.rentora.dto;

import com.rentora.domain.BookingStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record BookingDetailDto(
        UUID bookingId,
        UUID productId,
        String productTitle,
        String productImageUrl,
        UUID ownerId,
        String ownerName,
        UUID renterId,
        String renterName,
        LocalDate startDate,
        LocalDate endDate,
        BigDecimal rentalAmount,
        BigDecimal deposit,
        BigDecimal platformFee,
        BigDecimal tax,
        BigDecimal total,
        String currency,
        BookingStatus status,
        String rejectionReason,
        String cancellationReason,
        Instant expiresAt,
        Instant createdAt,
        Instant updatedAt,
        List<BookingEventDto> events
) {}
