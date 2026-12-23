package com.rentora.dto;

import java.time.Instant;
import java.util.UUID;

public class ReviewDto {

    private UUID reviewId;
    private UUID bookingId;
    private UUID productId;
    private UUID reviewerId;
    private String reviewerName;
    private UUID revieweeId;
    private String reviewType;
    private Integer rating;
    private String comment;
    private Instant createdAt;

    public ReviewDto() {}

    public ReviewDto(UUID reviewId, UUID bookingId, UUID productId, UUID reviewerId, String reviewerName, UUID revieweeId, String reviewType, Integer rating, String comment, Instant createdAt) {
        this.reviewId = reviewId;
        this.bookingId = bookingId;
        this.productId = productId;
        this.reviewerId = reviewerId;
        this.reviewerName = reviewerName;
        this.revieweeId = revieweeId;
        this.reviewType = reviewType;
        this.rating = rating;
        this.comment = comment;
        this.createdAt = createdAt;
    }

    public UUID getReviewId() { return reviewId; }
    public void setReviewId(UUID reviewId) { this.reviewId = reviewId; }

    public UUID getBookingId() { return bookingId; }
    public void setBookingId(UUID bookingId) { this.bookingId = bookingId; }

    public UUID getProductId() { return productId; }
    public void setProductId(UUID productId) { this.productId = productId; }

    public UUID getReviewerId() { return reviewerId; }
    public void setReviewerId(UUID reviewerId) { this.reviewerId = reviewerId; }

    public String getReviewerName() { return reviewerName; }
    public void setReviewerName(String reviewerName) { this.reviewerName = reviewerName; }

    public UUID getRevieweeId() { return revieweeId; }
    public void setRevieweeId(UUID revieweeId) { this.revieweeId = revieweeId; }

    public String getReviewType() { return reviewType; }
    public void setReviewType(String reviewType) { this.reviewType = reviewType; }

    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }

    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
