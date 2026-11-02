package com.rentora.controller;

import com.rentora.dto.*;
import com.rentora.security.UserPrincipal;
import com.rentora.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cart")
@Tag(name = "Cart & Multi-Item Checkout", description = "Endpoints for managing rental cart and multi-item reservations (FR-31)")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    @Operation(summary = "Get current user's rental cart with recomputed prices and totals")
    public ResponseEntity<CartResponse> getCart(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(cartService.getCart(principal.getUserId()));
    }

    @PostMapping("/items")
    @Operation(summary = "Add an item with rental dates and protection to cart")
    public ResponseEntity<CartItemResponse> addItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AddCartItemRequest request
    ) {
        return ResponseEntity.ok(cartService.addItem(principal.getUserId(), request));
    }

    @PatchMapping("/items/{cartItemId}")
    @Operation(summary = "Update dates, variant or protection on a cart item")
    public ResponseEntity<CartItemResponse> updateItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID cartItemId,
            @RequestBody UpdateCartItemRequest request
    ) {
        return ResponseEntity.ok(cartService.updateItem(principal.getUserId(), cartItemId, request));
    }

    @DeleteMapping("/items/{cartItemId}")
    @Operation(summary = "Remove an item from cart")
    public ResponseEntity<Void> removeItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID cartItemId
    ) {
        cartService.removeItem(principal.getUserId(), cartItemId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    @Operation(summary = "Clear all items from user's cart")
    public ResponseEntity<Void> clearCart(@AuthenticationPrincipal UserPrincipal principal) {
        cartService.clearCart(principal.getUserId());
        return ResponseEntity.noContent().build();
    }
}
