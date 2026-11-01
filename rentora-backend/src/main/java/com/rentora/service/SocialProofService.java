package com.rentora.service;

import com.rentora.domain.BookingStatus;
import com.rentora.domain.Product;
import com.rentora.dto.SocialProofResponse;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
public class SocialProofService {

    private final ProductRepository productRepository;
    private final BookingRepository bookingRepository;

    private static final List<BookingStatus> CONFIRMED_STATUSES = Arrays.asList(
            BookingStatus.PAID,
            BookingStatus.ACTIVE,
            BookingStatus.COMPLETED
    );

    public SocialProofService(ProductRepository productRepository, BookingRepository bookingRepository) {
        this.productRepository = productRepository;
        this.bookingRepository = bookingRepository;
    }

    @Transactional(readOnly = true)
    public SocialProofResponse getSocialProof(UUID productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        Instant now = Instant.now();
        Instant thirtyDaysAgo = now.minus(30, ChronoUnit.DAYS);
        Instant fourteenDaysAgo = now.minus(14, ChronoUnit.DAYS);

        // Compute real booking counts within last 30 days
        long countThisMonth = bookingRepository.countRecentBookingsForProduct(productId, CONFIRMED_STATUSES, thirtyDaysAgo);

        // Created within last 14 days is "New"
        boolean isNew = product.getCreatedAt() != null && product.getCreatedAt().isAfter(fourteenDaysAgo);

        // Trending if rented 3+ times this month
        boolean isTrending = countThisMonth >= 3;

        boolean verifiedOwner = product.getOwner() != null &&
                product.getOwner().getAccountStatus() != null &&
                product.getOwner().getAccountStatus().equalsIgnoreCase("ACTIVE");

        return new SocialProofResponse(
                productId,
                countThisMonth,
                isTrending,
                product.getCondition() != null ? product.getCondition().name() : "GOOD",
                verifiedOwner,
                isNew
        );
    }
}
