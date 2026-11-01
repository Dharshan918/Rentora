package com.rentora.controller;

import com.rentora.dto.*;
import com.rentora.security.UserPrincipal;
import com.rentora.service.CategoryService;
import com.rentora.service.ProductModerationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@Tag(name = "Administration", description = "Privileged administrator operations and content moderation")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final ProductModerationService moderationService;
    private final CategoryService categoryService;

    public AdminController(ProductModerationService moderationService, CategoryService categoryService) {
        this.moderationService = moderationService;
        this.categoryService = categoryService;
    }

    @GetMapping("/reports")
    @Operation(summary = "Get system reports queue (Admin role required)")
    public ResponseEntity<Map<String, Object>> getAdminReports() {
        return ResponseEntity.ok(Map.of(
                "status", "SUCCESS",
                "reports", Collections.emptyList(),
                "totalCount", 0
        ));
    }

    @GetMapping("/products")
    @Operation(summary = "Get listings pending moderation review")
    public ResponseEntity<PagedResult<ProductSummaryDto>> getPendingProducts(
            @PageableDefault(size = 12) Pageable pageable) {
        return ResponseEntity.ok(moderationService.getPendingListings(pageable));
    }

    @PostMapping("/products/{id}/approve")
    @Operation(summary = "Approve a pending listing (Admin only)")
    public ResponseEntity<ProductDetailDto> approveProduct(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(moderationService.approveListing(id, principal.getUserId()));
    }

    @PostMapping("/products/{id}/reject")
    @Operation(summary = "Reject a pending listing with rationale (Admin only)")
    public ResponseEntity<ProductDetailDto> rejectProduct(
            @PathVariable("id") UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody Map<String, String> body) {
        String reason = body.getOrDefault("reason", "Violates marketplace terms");
        return ResponseEntity.ok(moderationService.rejectListing(id, principal.getUserId(), reason));
    }

    @PostMapping("/categories")
    @Operation(summary = "Create a new product category (Admin only)")
    public ResponseEntity<CategoryDto> createCategory(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CategoryCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(categoryService.createCategory(request, principal.getUserId()));
    }
}
