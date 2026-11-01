package com.rentora.controller;

import com.rentora.dto.BookingDetailDto;
import com.rentora.dto.BookingSummaryDto;
import com.rentora.dto.RejectionRequest;
import com.rentora.security.UserPrincipal;
import com.rentora.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/owner/bookings")
@Tag(name = "Owner Bookings", description = "Endpoints for owners to view and moderate incoming booking requests")
@PreAuthorize("hasRole('OWNER')")
@SecurityRequirement(name = "bearerAuth")
public class OwnerBookingController {

    private final BookingService bookingService;

    public OwnerBookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    @Operation(summary = "Get all rental booking requests for owner's items")
    public ResponseEntity<List<BookingSummaryDto>> getOwnerBookings(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.getOwnerBookings(principal.getUserId()));
    }

    @PostMapping("/{id}/approve")
    @Operation(summary = "Owner approves a booking request")
    public ResponseEntity<BookingDetailDto> approveBooking(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.approveBooking(id, principal.getUserId()));
    }

    @PostMapping("/{id}/reject")
    @Operation(summary = "Owner rejects a booking request with reason")
    public ResponseEntity<BookingDetailDto> rejectBooking(
            @PathVariable("id") UUID id,
            @Valid @RequestBody RejectionRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.rejectBooking(id, principal.getUserId(), request.reason()));
    }
}
