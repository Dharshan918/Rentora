package com.rentora.controller;

import com.rentora.dto.*;
import com.rentora.security.UserPrincipal;
import com.rentora.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/bookings")
@Tag(name = "Bookings", description = "Endpoints for rental requests, price quotes, and lifecycle")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping("/quote")
    @Operation(summary = "Calculate transparent rental price quote and fee breakdown")
    public ResponseEntity<PriceQuoteDto> getQuote(@Valid @RequestBody PriceQuoteRequest request) {
        return ResponseEntity.ok(bookingService.getQuote(request));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create an expiring booking hold for rental item")
    public ResponseEntity<BookingDetailDto> createBooking(
            @Valid @RequestBody BookingCreateRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.createBooking(request, principal.getUserId()));
    }

    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "List all bookings made by the authenticated renter")
    public ResponseEntity<List<BookingSummaryDto>> getMyBookings(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.getRenterBookings(principal.getUserId()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get full booking details and event timeline")
    public ResponseEntity<BookingDetailDto> getBookingDetail(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return ResponseEntity.ok(bookingService.getBookingDetail(id, principal.getUserId(), isAdmin));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Cancel a booking request or rental")
    public ResponseEntity<BookingDetailDto> cancelBooking(
            @PathVariable("id") UUID id,
            @Valid @RequestBody CancellationRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, principal.getUserId(), request.reason()));
    }

    @PostMapping("/{id}/handover")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Acknowledge physical handover/pickup of item, activating the rental")
    public ResponseEntity<BookingDetailDto> confirmHandover(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.handoverItem(id, principal.getUserId()));
    }

    @PostMapping("/{id}/return")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Acknowledge physical return of item, completing rental and releasing deposit")
    public ResponseEntity<BookingDetailDto> confirmReturn(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.returnItem(id, principal.getUserId()));
    }
}
