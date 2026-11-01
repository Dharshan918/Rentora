package com.rentora.dto;

import com.rentora.domain.PaymentProvider;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record PaymentOrderRequest(
        @NotNull(message = "Booking ID is required")
        UUID bookingId,

        PaymentProvider provider
) {}
