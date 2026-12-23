package com.rentora.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reviews", uniqueConstraints = {
    @UniqueConstraint(name = "uq_booking_reviewer", columnNames = {"booking_id", "reviewer_id"})
})
public class Review {

    @Id
    @Column(name = "review_id", updatable = false, nullable = false)
    private UUID reviewId;

    @Column(name = "booking_id", nullable = false)
    private UUID bookingId;

    @Column(name = "product_id", nullable = false)
    private UUID productId;

    @Column(name = "reviewer_id", nullable = false)
    private UUID reviewerId;

    @Column(name = "reviewee_id", nullable = false)
    private UUID revieweeId;

    @Column(name = "review_type", nullable = false, length = 30)
    private String reviewType; // 'RENTER_TO_OWNER', 'OWNER_TO_RENTER'

    @Column(name = "rating", nullable = false)
    private Integer rating; // 1 to 5

    @Column(name = "comment", columnDefinition = "TEXT")
    private String comment;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public Review() {
        this.reviewId = UUID.randomUUID();
        this.createdAt = Instant.now();
    }

    public Review(UUID bookingId, UUID productId, UUID reviewerId, UUID revieweeId, String reviewType, Integer rating, String comment) {
        this.reviewId = UUID.randomUUID();
        this.bookingId = bookingId;
        this.productId = productId;
        this.reviewerId = reviewerId;
        this.revieweeId = revieweeId;
        this.reviewType = reviewType;
        this.rating = rating;
        this.comment = comment;
        this.createdAt = Instant.now();
    }

    public UUID getReviewId() { return reviewId; }
    public void setReviewId(UUID reviewId) { this.reviewId = reviewId; }

    public UUID getBookingId() { return bookingId; }
    public void setBookingId(UUID bookingId) { this.bookingId = bookingId; }

    public UUID getProductId() { return productId; }
    public void setProductId(UUID productId) { this.productId = productId; }

    public UUID getReviewerId() { return reviewerId; }
    public void setReviewerId(UUID reviewerId) { this.reviewerId = reviewerId; }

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
