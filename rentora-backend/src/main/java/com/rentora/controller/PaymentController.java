package com.rentora.controller;

import com.rentora.dto.PaymentConfirmDto;
import com.rentora.dto.PaymentConfirmRequest;
import com.rentora.dto.PaymentOrderDto;
import com.rentora.dto.PaymentOrderRequest;
import com.rentora.security.UserPrincipal;
import com.rentora.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/payments")
@Tag(name = "Payments", description = "Endpoints for sandbox checkout, confirmation, and signed webhooks")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/orders")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create a provider sandbox order for a requested/approved booking")
    public ResponseEntity<PaymentOrderDto> createOrder(
            @Valid @RequestBody PaymentOrderRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(paymentService.createOrder(request, principal.getUserId()));
    }

    @PostMapping("/confirm")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Confirm payment with provider payment ID and signed signature")
    public ResponseEntity<PaymentConfirmDto> confirmPayment(
            @Valid @RequestBody PaymentConfirmRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(paymentService.confirmPayment(request, principal.getUserId()));
    }

    @PostMapping("/webhooks/{provider}")
    @Operation(summary = "Signed provider webhook notification callback (idempotent)")
    public ResponseEntity<Map<String, String>> handleWebhook(
            @PathVariable("provider") String provider,
            @RequestBody String payload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String razorpaySig,
            @RequestHeader(value = "X-Webhook-Signature", required = false) String genericSig) {

        String signature = razorpaySig != null ? razorpaySig : genericSig;
        paymentService.processWebhook(provider, payload, signature);
        return ResponseEntity.ok(Map.of("status", "ok", "message", "Webhook processed successfully"));
    }
}
