package com.rentora.controller;

import com.rentora.dto.*;
import com.rentora.security.UserPrincipal;
import com.rentora.service.ProductAvailabilityService;
import com.rentora.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/products")
@Tag(name = "Products", description = "Endpoints for browsing, searching, and managing rental listings")
public class ProductController {

    private final ProductService productService;
    private final ProductAvailabilityService availabilityService;
    private final com.rentora.service.SocialProofService socialProofService;
    private final com.rentora.repository.ProductVariantRepository variantRepository;
    private final com.rentora.repository.ProductPricingTierRepository pricingTierRepository;

    public ProductController(ProductService productService,
                             ProductAvailabilityService availabilityService,
                             com.rentora.service.SocialProofService socialProofService,
                             com.rentora.repository.ProductVariantRepository variantRepository,
                             com.rentora.repository.ProductPricingTierRepository pricingTierRepository) {
        this.productService = productService;
        this.availabilityService = availabilityService;
        this.socialProofService = socialProofService;
        this.variantRepository = variantRepository;
        this.pricingTierRepository = pricingTierRepository;
    }

    @GetMapping("/{id}/variants")
    @Operation(summary = "Get product variants and accessory bundles (FR-30)")
    public ResponseEntity<java.util.List<com.rentora.dto.ProductVariantDto>> getVariants(@PathVariable("id") UUID id) {
        return ResponseEntity.ok(variantRepository.findByProduct_ProductIdOrderByDisplayOrderAsc(id).stream()
                .map(v -> new com.rentora.dto.ProductVariantDto(
                        v.getVariantId(),
                        v.getProduct().getProductId(),
                        v.getVariantName(),
                        v.getDailyPrice(),
                        v.getDeposit(),
                        v.getDescription(),
                        v.getDisplayOrder()
                )).toList());
    }

    @GetMapping("/{id}/tiers")
    @Operation(summary = "Get long-duration rental discount tiers (FR-30)")
    public ResponseEntity<java.util.List<com.rentora.dto.ProductPricingTierDto>> getPricingTiers(@PathVariable("id") UUID id) {
        return ResponseEntity.ok(pricingTierRepository.findByProduct_ProductIdOrderByMinDaysAsc(id).stream()
                .map(t -> new com.rentora.dto.ProductPricingTierDto(
                        t.getTierId(),
                        t.getProduct().getProductId(),
                        t.getMinDays(),
                        t.getDiscountPercentage(),
                        t.getTierLabel()
                )).toList());
    }

    @GetMapping("/{id}/social-proof")
    @Operation(summary = "Get verified real-world social proof metrics for a listing (FR-28)")
    public ResponseEntity<com.rentora.dto.SocialProofResponse> getSocialProof(@PathVariable("id") UUID id) {
        return ResponseEntity.ok(socialProofService.getSocialProof(id));
    }

    @GetMapping
    @Operation(summary = "Search and filter active rental listings (Public)")
    public ResponseEntity<PagedResult<ProductSummaryDto>> searchProducts(ProductSearchCriteria criteria) {
        return ResponseEntity.ok(productService.searchProducts(criteria));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product details (Public for ACTIVE; Owner/Admin for any status)")
    public ResponseEntity<ProductDetailDto> getProductDetail(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        UUID currentUserId = principal != null ? principal.getUserId() : null;
        boolean isAdmin = principal != null && principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return ResponseEntity.ok(productService.getProductDetail(id, currentUserId, isAdmin));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create a new rental listing as DRAFT (Owner)")
    public ResponseEntity<ProductDetailDto> createDraft(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProductCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createDraft(principal.getUserId(), request));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update an owned listing (Owner only)")
    public ResponseEntity<ProductDetailDto> updateProduct(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ProductUpdateRequest request) {
        return ResponseEntity.ok(productService.updateProduct(id, principal.getUserId(), request));
    }

    @PostMapping("/{id}/submit")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Submit DRAFT listing for review (or publish if auto-approve configured)")
    public ResponseEntity<ProductDetailDto> submitListing(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(productService.submitListing(id, principal.getUserId()));
    }

    @PostMapping("/{id}/pause")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Pause an active listing (Owner only)")
    public ResponseEntity<ProductDetailDto> pauseListing(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(productService.pauseListing(id, principal.getUserId()));
    }

    @PostMapping("/{id}/resume")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Resume a paused listing (Owner only)")
    public ResponseEntity<ProductDetailDto> resumeListing(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(productService.resumeListing(id, principal.getUserId()));
    }

    @GetMapping("/{id}/availability")
    @Operation(summary = "Get blocked availability date ranges for a product (Public)")
    public ResponseEntity<List<AvailabilityRangeDto>> getAvailability(
            @PathVariable("id") UUID id,
            @RequestParam(value = "from", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(value = "to", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ResponseEntity.ok(availabilityService.getBlockedRanges(id, from, to));
    }

    @PutMapping("/{id}/availability")
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Set blocked availability dates for a product (Owner only)")
    public ResponseEntity<List<AvailabilityRangeDto>> setAvailability(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody List<AvailabilityRangeDto> ranges) {
        return ResponseEntity.ok(availabilityService.setBlockedRanges(id, principal.getUserId(), ranges));
    }
}
