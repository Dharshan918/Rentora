package com.rentora.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record PaymentConfirmRequest(
        @NotNull(message = "Booking ID is required")
        UUID bookingId,

        @NotBlank(message = "Provider order ID is required")
        String providerOrderId,

        @NotBlank(message = "Provider payment ID is required")
        String providerPaymentId,

        @NotBlank(message = "Signature is required")
        String signature
) {}
