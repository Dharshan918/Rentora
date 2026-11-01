package com.rentora.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record PaymentOrderDto(
        UUID paymentId,
        UUID bookingId,
        String provider,
        String providerOrderId,
        BigDecimal amount,
        String currency,
        String keyId,
        String description
) {}
