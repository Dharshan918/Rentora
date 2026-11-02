package com.rentora.controller;

import com.rentora.dto.WaitlistJoinRequest;
import com.rentora.dto.WaitlistStatusDto;
import com.rentora.security.UserPrincipal;
import com.rentora.service.WaitlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/waitlist")
@Tag(name = "Waitlist & Vote to Launch", description = "Endpoints for demand aggregation in unserviced areas or concept items (FR-36)")
public class WaitlistController {

    private final WaitlistService waitlistService;

    public WaitlistController(WaitlistService waitlistService) {
        this.waitlistService = waitlistService;
    }

    @PostMapping({"", "/join"})
    @Operation(summary = "Vote to launch / Join waitlist for a product or category in a city")
    public ResponseEntity<WaitlistStatusDto> joinWaitlist(
            @Valid @RequestBody WaitlistJoinRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        UUID userId = principal != null ? principal.getUserId() : null;
        return ResponseEntity.ok(waitlistService.joinWaitlist(request, userId));
    }

    @GetMapping("/status")
    @Operation(summary = "Get current vote count and waitlist progress for an item")
    public ResponseEntity<WaitlistStatusDto> getStatus(
            @RequestParam(required = false) UUID productId,
            @RequestParam(defaultValue = "Bengaluru") String city,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        UUID userId = principal != null ? principal.getUserId() : null;
        return ResponseEntity.ok(waitlistService.getWaitlistStatus(productId, city, userId));
    }
}
