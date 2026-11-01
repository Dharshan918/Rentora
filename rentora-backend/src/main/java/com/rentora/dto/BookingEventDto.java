package com.rentora.dto;

import java.time.Instant;
import java.util.UUID;

public record BookingEventDto(
        UUID eventId,
        String actorName,
        String previousStatus,
        String newStatus,
        String note,
        Instant createdAt
) {}
