package com.rentora.controller;

import com.rentora.dto.KycStatusResponse;
import com.rentora.dto.KycSubmitRequest;
import com.rentora.security.UserPrincipal;
import com.rentora.service.KycService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/kyc")
@Tag(name = "KYC & Document Verification", description = "Endpoints for user identity and government document verification (FR-32)")
public class KycController {

    private final KycService kycService;

    public KycController(KycService kycService) {
        this.kycService = kycService;
    }

    @GetMapping("/status")
    @Operation(summary = "Get current user's KYC verification status")
    public ResponseEntity<KycStatusResponse> getStatus(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(kycService.getKycStatus(principal.getUserId()));
    }

    @PostMapping({"", "/submit"})
    @Operation(summary = "Submit government ID documents and selfie for verification")
    public ResponseEntity<KycStatusResponse> submitKyc(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody KycSubmitRequest request
    ) {
        return ResponseEntity.ok(kycService.submitKyc(principal.getUserId(), request));
    }

    @PostMapping("/admin/{kycId}/review")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Admin review of submitted KYC verification (Approve/Reject)")
    public ResponseEntity<KycStatusResponse> reviewKyc(
            @PathVariable UUID kycId,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        boolean approve = Boolean.TRUE.equals(body.get("approve"));
        String reason = (String) body.get("reason");
        return ResponseEntity.ok(kycService.reviewKyc(kycId, approve, reason, principal.getUserId()));
    }
}
