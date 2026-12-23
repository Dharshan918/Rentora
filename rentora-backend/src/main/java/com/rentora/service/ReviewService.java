package com.rentora.service;

import com.rentora.domain.Booking;
import com.rentora.domain.Review;
import com.rentora.domain.User;
import com.rentora.dto.ReviewCreateRequest;
import com.rentora.dto.ReviewDto;
import com.rentora.exception.ConflictException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.exception.UnauthorizedActionException;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.ReviewRepository;
import com.rentora.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ReviewService(
            ReviewRepository reviewRepository,
            BookingRepository bookingRepository,
            UserRepository userRepository,
            NotificationService notificationService) {
        this.reviewRepository = reviewRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public ReviewDto createReview(UUID reviewerId, ReviewCreateRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + request.getBookingId()));

        // Check if rental is in reviewable state (COMPLETED or RETURNED)
        String status = booking.getStatus().name();
        if (!"COMPLETED".equalsIgnoreCase(status) && !"RETURNED".equalsIgnoreCase(status)) {
            throw new ConflictException("Reviews can only be submitted after the rental is completed or returned.");
        }

        // Determine reviewer role and reviewee
        UUID renterId = booking.getRenter().getUserId();
        UUID ownerId = booking.getProduct().getOwner().getUserId();

        String reviewType;
        UUID revieweeId;

        if (reviewerId.equals(renterId)) {
            reviewType = "RENTER_TO_OWNER";
            revieweeId = ownerId;
        } else if (reviewerId.equals(ownerId)) {
            reviewType = "OWNER_TO_RENTER";
            revieweeId = renterId;
        } else {
            throw new UnauthorizedActionException("Only the renter or product owner can review this booking.");
        }

        // Check anti-duplicate constraint
        if (reviewRepository.existsByBookingIdAndReviewerId(booking.getBookingId(), reviewerId)) {
            throw new ConflictException("You have already submitted a review for this booking.");
        }

        Review review = new Review(
                booking.getBookingId(),
                booking.getProduct().getProductId(),
                reviewerId,
                revieweeId,
                reviewType,
                request.getRating(),
                request.getComment()
        );

        Review saved = reviewRepository.save(review);

        // Send notification to reviewee
        User reviewer = userRepository.findById(reviewerId).orElse(null);
        String reviewerName = reviewer != null ? reviewer.getName() : "A community member";
        notificationService.createNotification(
                revieweeId,
                "New Rating Received ⭐",
                reviewerName + " gave you a " + request.getRating() + "-star rating for booking #" + booking.getBookingId().toString().substring(0, 8),
                "REVIEW_REQUEST",
                "/products/" + booking.getProduct().getProductId()
        );

        return toDto(saved, reviewerName);
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> getProductReviews(UUID productId) {
        List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
        return reviews.stream().map(r -> {
            String reviewerName = userRepository.findById(r.getReviewerId()).map(User::getName).orElse("Verified Renter");
            return toDto(r, reviewerName);
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> getUserReviews(UUID userId) {
        List<Review> reviews = reviewRepository.findByRevieweeIdOrderByCreatedAtDesc(userId);
        return reviews.stream().map(r -> {
            String reviewerName = userRepository.findById(r.getReviewerId()).map(User::getName).orElse("Verified User");
            return toDto(r, reviewerName);
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getProductRatingSummary(UUID productId) {
        Double avg = reviewRepository.getAverageRatingForProduct(productId);
        Long count = reviewRepository.getReviewCountForProduct(productId);
        return Map.of(
                "productId", productId,
                "averageRating", avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0,
                "totalReviews", count != null ? count : 0L
        );
    }

    private ReviewDto toDto(Review r, String reviewerName) {
        return new ReviewDto(
                r.getReviewId(),
                r.getBookingId(),
                r.getProductId(),
                r.getReviewerId(),
                reviewerName,
                r.getRevieweeId(),
                r.getReviewType(),
                r.getRating(),
                r.getComment(),
                r.getCreatedAt()
        );
    }
}
