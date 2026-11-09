package com.rentora.controller.internal;

import com.rentora.domain.*;
import com.rentora.dto.AvailabilityRangeDto;
import com.rentora.dto.PriceQuoteDto;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.ProductRepository;
import com.rentora.service.PricingService;
import com.rentora.service.ProductAvailabilityService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/internal/ai/tools")
public class InternalAiToolController {

    private final ProductRepository productRepository;
    private final ProductAvailabilityService availabilityService;
    private final BookingRepository bookingRepository;
    private final PricingService pricingService;
    private final com.rentora.service.CouponService couponService;
    private final String serviceSecret;

    public InternalAiToolController(
            ProductRepository productRepository,
            ProductAvailabilityService availabilityService,
            BookingRepository bookingRepository,
            PricingService pricingService,
            com.rentora.service.CouponService couponService,
            @Value("${rentora.ai.service-secret:rentora_internal_ai_secret_key_change_in_prod}") String serviceSecret) {
        this.productRepository = productRepository;
        this.availabilityService = availabilityService;
        this.bookingRepository = bookingRepository;
        this.pricingService = pricingService;
        this.couponService = couponService;
        this.serviceSecret = serviceSecret;
    }

    private void authenticateSecret(String headerSecret) {
        if (headerSecret == null || !headerSecret.trim().equals(serviceSecret.trim())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or missing X-Rentora-Internal-Secret header");
        }
    }

    // 1. Tool: search_listings
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    @PostMapping("/search-listings")
    public ResponseEntity<Map<String, Object>> searchListings(
            @RequestHeader(value = "X-Rentora-Internal-Secret", required = false) String secret,
            @RequestBody(required = false) Map<String, Object> body) {
        authenticateSecret(secret);

        String query = body != null && body.get("query") != null ? body.get("query").toString().toLowerCase() : null;
        String category = body != null && body.get("category") != null ? body.get("category").toString() : null;
        String city = body != null && body.get("city") != null ? body.get("city").toString() : null;
        BigDecimal maxPrice = null;
        if (body != null && body.get("max_price") != null) {
            try {
                maxPrice = new BigDecimal(body.get("max_price").toString());
            } catch (Exception ignored) {}
        }
        int limit = 10;
        if (body != null && body.get("limit") != null) {
            try {
                limit = Integer.parseInt(body.get("limit").toString());
            } catch (Exception ignored) {}
        }

        final BigDecimal finalMaxPrice = maxPrice;
        final String finalQuery = query;
        final String finalCategory = category;
        final String finalCity = city;

        List<Product> products = productRepository.findAll().stream()
                .filter(p -> p.getStatus() == ProductStatus.ACTIVE)
                .filter(p -> finalQuery == null || p.getTitle().toLowerCase().contains(finalQuery) || (p.getDescription() != null && p.getDescription().toLowerCase().contains(finalQuery)))
                .filter(p -> finalCategory == null || (p.getCategory() != null && (p.getCategory().getName().equalsIgnoreCase(finalCategory) || p.getCategory().getSlug().equalsIgnoreCase(finalCategory))))
                .filter(p -> finalCity == null || (p.getCity() != null && p.getCity().equalsIgnoreCase(finalCity)))
                .filter(p -> finalMaxPrice == null || p.getDailyPrice().compareTo(finalMaxPrice) <= 0)
                .limit(limit)
                .collect(Collectors.toList());

        List<Map<String, Object>> items = products.stream().map(p -> {
            Map<String, Object> item = new HashMap<>();
            item.put("product_id", p.getProductId().toString());
            item.put("title", p.getTitle());
            item.put("description", p.getDescription());
            item.put("daily_price", p.getDailyPrice());
            item.put("deposit", p.getDeposit());
            item.put("currency", p.getCurrency());
            item.put("city", p.getCity());
            item.put("condition", p.getCondition() != null ? p.getCondition().name() : null);
            item.put("category", p.getCategory() != null ? p.getCategory().getName() : null);
            item.put("images", p.getImages() != null ? p.getImages().stream().map(ProductImage::getObjectKey).collect(Collectors.toList()) : List.of());
            return item;
        }).collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("count", items.size());
        response.put("items", items);
        return ResponseEntity.ok(response);
    }

    // 2. Tool: check_availability
    @PostMapping("/check-availability")
    public ResponseEntity<Map<String, Object>> checkAvailability(
            @RequestHeader(value = "X-Rentora-Internal-Secret", required = false) String secret,
            @RequestBody Map<String, Object> body) {
        authenticateSecret(secret);

        if (body.get("product_id") == null || body.get("start_date") == null || body.get("end_date") == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "product_id, start_date, and end_date are required");
        }

        UUID productId = UUID.fromString(body.get("product_id").toString());
        LocalDate startDate = LocalDate.parse(body.get("start_date").toString());
        LocalDate endDate = LocalDate.parse(body.get("end_date").toString());

        long overlappingBookings = bookingRepository.countOverlappingBookings(
                productId,
                startDate,
                endDate,
                List.of(BookingStatus.REQUESTED, BookingStatus.APPROVED, BookingStatus.PAID, BookingStatus.ACTIVE)
        );

        List<AvailabilityRangeDto> blockedRanges = availabilityService.getBlockedRanges(productId, startDate, endDate);
        boolean hasBlockedRange = blockedRanges.stream().anyMatch(range ->
                !range.getEndDate().isBefore(startDate) && !range.getStartDate().isAfter(endDate)
        );

        boolean isAvailable = (overlappingBookings == 0) && !hasBlockedRange;

        Map<String, Object> res = new HashMap<>();
        res.put("product_id", productId.toString());
        res.put("start_date", startDate.toString());
        res.put("end_date", endDate.toString());
        res.put("is_available", isAvailable);
        res.put("conflicting_booking_count", overlappingBookings);
        res.put("blocked_ranges", blockedRanges);

        return ResponseEntity.ok(res);
    }

    // 3. Tool: calculate_price
    @PostMapping("/calculate-price")
    public ResponseEntity<Map<String, Object>> calculatePrice(
            @RequestHeader(value = "X-Rentora-Internal-Secret", required = false) String secret,
            @RequestBody Map<String, Object> body) {
        authenticateSecret(secret);

        if (body.get("product_id") == null || body.get("start_date") == null || body.get("end_date") == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "product_id, start_date, and end_date are required");
        }

        UUID productId = UUID.fromString(body.get("product_id").toString());
        LocalDate startDate = LocalDate.parse(body.get("start_date").toString());
        LocalDate endDate = LocalDate.parse(body.get("end_date").toString());

        UUID variantId = null;
        if (body.get("variant_id") != null) {
            variantId = UUID.fromString(body.get("variant_id").toString());
        }

        boolean damageProtection = body.get("damage_protection") != null && Boolean.parseBoolean(body.get("damage_protection").toString());

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

        PriceQuoteDto quote = pricingService.calculateQuote(product, variantId, startDate, endDate, damageProtection);

        Map<String, Object> res = new HashMap<>();
        res.put("product_id", productId.toString());
        res.put("start_date", startDate.toString());
        res.put("end_date", endDate.toString());
        res.put("rental_days", quote.rentalDays());
        res.put("rent_amount", quote.rentalAmount());
        res.put("deposit_amount", quote.deposit());
        res.put("platform_fee", quote.platformFee());
        res.put("gst_amount", quote.tax());
        res.put("damage_protection_fee", quote.damageProtectionFee());
        res.put("total_payable", quote.total());
        res.put("currency", quote.currency());

        return ResponseEntity.ok(res);
    }

    // 4. Tool: booking_status
    @GetMapping("/booking-status/{bookingId}")
    public ResponseEntity<Map<String, Object>> getBookingStatus(
            @RequestHeader(value = "X-Rentora-Internal-Secret", required = false) String secret,
            @RequestHeader(value = "X-Delegated-User-Id", required = false) String delegatedUserIdStr,
            @PathVariable UUID bookingId) {
        authenticateSecret(secret);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));

        if (delegatedUserIdStr != null && !delegatedUserIdStr.isBlank()) {
            UUID delegatedUserId = UUID.fromString(delegatedUserIdStr.trim());
            boolean isRenter = booking.getRenter() != null && booking.getRenter().getUserId().equals(delegatedUserId);
            boolean isOwner = booking.getProduct() != null && booking.getProduct().getOwner() != null &&
                    booking.getProduct().getOwner().getUserId().equals(delegatedUserId);

            if (!isRenter && !isOwner) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Delegated user is not authorized to view this booking");
            }
        }

        Map<String, Object> res = new HashMap<>();
        res.put("booking_id", booking.getBookingId().toString());
        res.put("status", booking.getStatus().name());
        res.put("start_date", booking.getStartDate().toString());
        res.put("end_date", booking.getEndDate().toString());
        res.put("rent_amount", booking.getRentalAmount());
        res.put("deposit_amount", booking.getDeposit());
        res.put("platform_fee", booking.getPlatformFee());
        res.put("total_amount", booking.getTotal());
        res.put("product_id", booking.getProduct() != null ? booking.getProduct().getProductId().toString() : null);
        res.put("product_title", booking.getProduct() != null ? booking.getProduct().getTitle() : null);

        return ResponseEntity.ok(res);
    }

    @PostMapping("/booking-status")
    public ResponseEntity<Map<String, Object>> postBookingStatus(
            @RequestHeader(value = "X-Rentora-Internal-Secret", required = false) String secret,
            @RequestHeader(value = "X-Delegated-User-Id", required = false) String delegatedUserIdStr,
            @RequestBody Map<String, Object> body) {
        authenticateSecret(secret);
        if (body.get("booking_id") == null && body.get("bookingId") == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "booking_id is required");
        }
        String bIdStr = body.get("booking_id") != null ? body.get("booking_id").toString() : body.get("bookingId").toString();
        return getBookingStatus(secret, delegatedUserIdStr, UUID.fromString(bIdStr));
    }

    // 5. Tool: list_my_coupons
    @PostMapping("/list-my-coupons")
    public ResponseEntity<Map<String, Object>> listMyCoupons(
            @RequestHeader(value = "X-Rentora-Internal-Secret", required = false) String secret,
            @RequestHeader(value = "X-Delegated-User-Id", required = false) String delegatedUserIdStr) {
        authenticateSecret(secret);
        List<com.rentora.dto.CouponResponseDto> coupons = couponService.getActiveCoupons();
        Map<String, Object> res = new HashMap<>();
        res.put("count", coupons.size());
        res.put("coupons", coupons);
        return ResponseEntity.ok(res);
    }
}
