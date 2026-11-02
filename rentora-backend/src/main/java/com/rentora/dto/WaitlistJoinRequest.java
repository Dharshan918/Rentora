package com.rentora.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

public record WaitlistJoinRequest(
        UUID productId,
        String categorySlug,

        @NotBlank(message = "City is required")
        String city,

        String email,
        String phone
) {}
