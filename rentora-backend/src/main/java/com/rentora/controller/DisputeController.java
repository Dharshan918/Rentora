package com.rentora.controller;

import com.rentora.dto.DisputeCreateRequest;
import com.rentora.dto.DisputeDto;
import com.rentora.security.UserPrincipal;
import com.rentora.service.DisputeService;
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
@RequestMapping("/api/v1/disputes")
@Tag(name = "Disputes", description = "Dispute filing, evidence submission, and resolution tracking (FR-14)")
@PreAuthorize("isAuthenticated()")
@SecurityRequirement(name = "bearerAuth")
public class DisputeController {

    private final DisputeService disputeService;

    public DisputeController(DisputeService disputeService) {
        this.disputeService = disputeService;
    }

    @PostMapping
    @Operation(summary = "Open a dispute for a booking (FR-14, UC-13)")
    public ResponseEntity<DisputeDto> openDispute(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody DisputeCreateRequest request) {
        DisputeDto dispute = disputeService.createDispute(principal.getUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(dispute);
    }

    @GetMapping("/me")
    @Operation(summary = "Get all disputes involving the current user")
    public ResponseEntity<List<DisputeDto>> getMyDisputes(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(disputeService.getUserDisputes(principal.getUserId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get dispute details by ID")
    public ResponseEntity<DisputeDto> getDispute(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return ResponseEntity.ok(disputeService.getDispute(id, principal.getUserId(), isAdmin));
    }
}
