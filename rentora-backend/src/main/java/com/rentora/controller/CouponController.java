package com.rentora.controller;

import com.rentora.dto.CouponApplyResultDto;
import com.rentora.dto.CouponResponseDto;
import com.rentora.dto.CouponValidateRequest;
import com.rentora.security.UserPrincipal;
import com.rentora.service.CouponService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/coupons")
@Tag(name = "Coupons & Discounts", description = "Endpoints for promo codes, cart discounts, and voucher validation (FR-32)")
public class CouponController {

    private final CouponService couponService;

    public CouponController(CouponService couponService) {
        this.couponService = couponService;
    }

    @GetMapping
    @Operation(summary = "Get list of active promotional coupons available for use")
    public ResponseEntity<List<CouponResponseDto>> getActiveCoupons() {
        return ResponseEntity.ok(couponService.getActiveCoupons());
    }

    @PostMapping("/validate")
    @Operation(summary = "Validate a promo code against cart total and user redemption history")
    public ResponseEntity<CouponApplyResultDto> validateCoupon(
            @Valid @RequestBody CouponValidateRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        UUID userId = principal != null ? principal.getUserId() : null;
        return ResponseEntity.ok(couponService.validateCoupon(request, userId));
    }
}
