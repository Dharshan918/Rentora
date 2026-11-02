package com.rentora.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record DeliveryOptionDto(
        UUID deliveryOptionId,
        UUID productId,
        Boolean deliveryAvailable,
        BigDecimal deliveryFee,
        Integer maxRadiusKm,
        Integer sameDayCutoffHour
) {}
