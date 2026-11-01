package com.rentora.dto;

import com.rentora.domain.PaymentStatus;
import java.util.UUID;

public record PaymentConfirmDto(
        UUID paymentId,
        UUID bookingId,
        PaymentStatus status,
        String message
) {}
