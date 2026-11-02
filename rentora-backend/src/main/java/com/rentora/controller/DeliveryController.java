package com.rentora.controller;

import com.rentora.dto.DeliveryOptionDto;
import com.rentora.service.DeliveryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/products/{productId}/delivery-options")
@Tag(name = "Delivery & Logistics", description = "Endpoints for owner-provided delivery options, radius, and fees (FR-33)")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @GetMapping
    @Operation(summary = "Get delivery options configured for a listing")
    public ResponseEntity<DeliveryOptionDto> getDeliveryOptions(@PathVariable UUID productId) {
        return ResponseEntity.ok(deliveryService.getDeliveryOptions(productId));
    }

    @PutMapping
    @PreAuthorize("hasAuthority('ROLE_OWNER')")
    @Operation(summary = "Configure delivery availability, fee, and service radius for a listing")
    public ResponseEntity<DeliveryOptionDto> setDeliveryOptions(
            @PathVariable UUID productId,
            @RequestBody DeliveryOptionDto dto
    ) {
        return ResponseEntity.ok(deliveryService.setDeliveryOptions(productId, dto));
    }
}
