package com.rentora.dto;

import java.util.UUID;

public record WaitlistStatusDto(
        UUID productId,
        String city,
        long voteCount,
        long targetGoal,
        boolean userJoined
) {}
