package com.rentora.controller;

import com.rentora.dto.ProductSummaryDto;
import com.rentora.security.UserPrincipal;
import com.rentora.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/owner/products")
@Tag(name = "Owner Dashboard", description = "Endpoints for owner listing management")
@PreAuthorize("isAuthenticated()")
@SecurityRequirement(name = "bearerAuth")
public class OwnerProductController {

    private final ProductService productService;

    public OwnerProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    @Operation(summary = "Get all listings owned by current authenticated user (any status)")
    public ResponseEntity<List<ProductSummaryDto>> getOwnerListings(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(productService.getOwnerListings(principal.getUserId()));
    }
}
