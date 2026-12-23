package com.rentora.controller;

import com.rentora.dto.ReviewCreateRequest;
import com.rentora.dto.ReviewDto;
import com.rentora.security.UserPrincipal;
import com.rentora.service.ReviewService;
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
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reviews")
@Tag(name = "Reviews", description = "Reciprocal rental reviews, ratings and community feedback (FR-13)")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Submit a review for a completed rental (FR-13, UC-12)")
    public ResponseEntity<ReviewDto> submitReview(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ReviewCreateRequest request) {
        ReviewDto review = reviewService.createReview(principal.getUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(review);
    }

    @GetMapping("/products/{productId}")
    @Operation(summary = "Get all reviews for a product")
    public ResponseEntity<List<ReviewDto>> getProductReviews(@PathVariable UUID productId) {
        return ResponseEntity.ok(reviewService.getProductReviews(productId));
    }

    @GetMapping("/products/{productId}/summary")
    @Operation(summary = "Get average rating and review counts for a product")
    public ResponseEntity<Map<String, Object>> getProductReviewSummary(@PathVariable UUID productId) {
        return ResponseEntity.ok(reviewService.getProductRatingSummary(productId));
    }

    @GetMapping("/users/{userId}")
    @Operation(summary = "Get all reviews received by a user (renter or owner)")
    public ResponseEntity<List<ReviewDto>> getUserReviews(@PathVariable UUID userId) {
        return ResponseEntity.ok(reviewService.getUserReviews(userId));
    }
}
