package com.rentora.controller;

import com.rentora.dto.ProductSummaryDto;
import com.rentora.security.UserPrincipal;
import com.rentora.service.WishlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/wishlist")
@Tag(name = "Wishlist", description = "Endpoints for managing user product wishlists (FR-28)")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    @Operation(summary = "Get current user's saved wishlist products")
    public ResponseEntity<List<ProductSummaryDto>> getWishlist(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(wishlistService.getUserWishlist(principal.getUserId()));
    }

    @GetMapping("/ids")
    @Operation(summary = "Get set of product UUIDs currently wishlisted by user")
    public ResponseEntity<Set<UUID>> getWishlistProductIds(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(wishlistService.getUserWishlistProductIds(principal.getUserId()));
    }

    @PostMapping("/{productId}")
    @Operation(summary = "Add a product to user's wishlist")
    public ResponseEntity<Map<String, Object>> addToWishlist(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID productId
    ) {
        boolean added = wishlistService.addToWishlist(principal.getUserId(), productId);
        return ResponseEntity.ok(Map.of("productId", productId, "added", added));
    }

    @DeleteMapping("/{productId}")
    @Operation(summary = "Remove a product from user's wishlist")
    public ResponseEntity<Map<String, Object>> removeFromWishlist(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID productId
    ) {
        boolean removed = wishlistService.removeFromWishlist(principal.getUserId(), productId);
        return ResponseEntity.ok(Map.of("productId", productId, "removed", removed));
    }
}
