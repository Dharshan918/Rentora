package com.rentora.service;

import com.rentora.domain.*;
import com.rentora.dto.*;
import com.rentora.exception.BookingConflictException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.exception.UnauthorizedActionException;
import com.rentora.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private static final Set<BookingStatus> OVERLAPPING_STATUSES = Set.of(
            BookingStatus.REQUESTED,
            BookingStatus.APPROVED,
            BookingStatus.PAID,
            BookingStatus.ACTIVE
    );

    private final BookingRepository bookingRepository;
    private final BookingEventRepository eventRepository;
    private final ProductRepository productRepository;
    private final ProductAvailabilityRepository availabilityRepository;
    private final UserRepository userRepository;
    private final PricingService pricingService;
    private final AuditService auditService;

    public BookingService(BookingRepository bookingRepository,
                          BookingEventRepository eventRepository,
                          ProductRepository productRepository,
                          ProductAvailabilityRepository availabilityRepository,
                          UserRepository userRepository,
                          PricingService pricingService,
                          AuditService auditService) {
        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.productRepository = productRepository;
        this.availabilityRepository = availabilityRepository;
        this.userRepository = userRepository;
        this.pricingService = pricingService;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public PriceQuoteDto getQuote(PriceQuoteRequest request) {
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.productId()));
        boolean dp = Boolean.TRUE.equals(request.damageProtection());
        return pricingService.calculateQuote(product, request.variantId(), request.startDate(), request.endDate(), dp);
    }

    @Transactional
    public BookingDetailDto createBooking(BookingCreateRequest request, UUID renterId) {
        // 1. Acquire pessimistic write lock on the product row (SRS §6.1 Concurrency Rule / TC-04)
        Product product = productRepository.findByIdWithLock(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.productId()));

        if (product.getStatus() != ProductStatus.ACTIVE) {
            throw new IllegalStateException("Product is not currently active for rental");
        }

        // 2. Prevent renting own listing
        if (product.getOwner().getUserId().equals(renterId)) {
            throw new IllegalArgumentException("Owners cannot rent their own listings");
        }

        LocalDate startDate = request.startDate();
        LocalDate endDate = request.endDate();
        if (!endDate.isAfter(startDate)) {
            throw new IllegalArgumentException("End date must be after start date");
        }

        // 3. Check for owner-blocked ranges in product_availability
        List<ProductAvailability> blockedRanges = availabilityRepository.findByProduct_ProductIdOrderByStartDateAsc(product.getProductId());
        boolean hasBlockedDate = blockedRanges.stream().anyMatch(b ->
                "BLOCKED".equalsIgnoreCase(b.getStatus()) &&
                !(endDate.isBefore(b.getStartDate()) || startDate.isAfter(b.getEndDate()))
        );
        if (hasBlockedDate) {
            throw new BookingConflictException("Selected dates overlap with an owner-blocked calendar period");
        }

        // 4. Check for overlapping existing active/held bookings
        long overlapCount = bookingRepository.countOverlappingBookings(
                product.getProductId(),
                startDate,
                endDate,
                OVERLAPPING_STATUSES
        );
        if (overlapCount > 0) {
            throw new BookingConflictException("The selected dates are no longer available for this item (conflict detected)");
        }

        // 5. Server recomputes price quote
        PriceQuoteDto quote = pricingService.calculateQuote(product, startDate, endDate);

        User renter = userRepository.findById(renterId)
                .orElseThrow(() -> new ResourceNotFoundException("Renter user not found"));

        UUID bookingId = UUID.randomUUID();
        Instant expiresAt = Instant.now().plus(24, ChronoUnit.HOURS);

        Booking booking = new Booking(
                bookingId,
                product,
                renter,
                startDate,
                endDate,
                quote.rentalAmount(),
                quote.deposit(),
                quote.platformFee(),
                quote.tax(),
                quote.total(),
                quote.currency(),
                BookingStatus.REQUESTED,
                expiresAt
        );

        Booking saved = bookingRepository.save(booking);

        // Record initial event
        BookingEvent initialEvent = new BookingEvent(
                UUID.randomUUID(),
                saved,
                renter,
                null,
                BookingStatus.REQUESTED.name(),
                "Rental booking requested by renter"
        );
        eventRepository.save(initialEvent);

        auditService.logAction(
                renterId,
                "BOOKING_REQUESTED",
                "Booking",
                bookingId,
                "{\"productId\":\"" + product.getProductId() + "\",\"total\":" + quote.total() + "}"
        );

        return toDetailDto(saved, List.of(initialEvent));
    }

    @Transactional
    public BookingDetailDto approveBooking(UUID bookingId, UUID ownerId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getProduct().getOwner().getUserId().equals(ownerId)) {
            throw new UnauthorizedActionException("Only the product owner can approve this booking");
        }

        BookingStatusMachine.validateTransition(booking.getStatus(), BookingStatus.APPROVED);

        // Revalidate overlap before approving
        long overlap = bookingRepository.countOverlappingBookingsExcluding(
                booking.getProduct().getProductId(),
                booking.getBookingId(),
                booking.getStartDate(),
                booking.getEndDate(),
                Set.of(BookingStatus.APPROVED, BookingStatus.PAID, BookingStatus.ACTIVE)
        );
        if (overlap > 0) {
            throw new BookingConflictException("Cannot approve: dates now conflict with another confirmed booking");
        }

        String prevStatus = booking.getStatus().name();
        booking.setStatus(BookingStatus.APPROVED);
        booking.setExpiresAt(Instant.now().plus(48, ChronoUnit.HOURS)); // 48h to complete payment
        Booking saved = bookingRepository.save(booking);

        User owner = booking.getProduct().getOwner();
        BookingEvent event = new BookingEvent(
                UUID.randomUUID(),
                saved,
                owner,
                prevStatus,
                BookingStatus.APPROVED.name(),
                "Owner approved booking request"
        );
        eventRepository.save(event);

        auditService.logAction(ownerId, "BOOKING_APPROVED", "Booking", bookingId, "{}");

        List<BookingEvent> allEvents = eventRepository.findByBooking_BookingIdOrderByCreatedAtAsc(bookingId);
        return toDetailDto(saved, allEvents);
    }

    @Transactional
    public BookingDetailDto rejectBooking(UUID bookingId, UUID ownerId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getProduct().getOwner().getUserId().equals(ownerId)) {
            throw new UnauthorizedActionException("Only the product owner can reject this booking");
        }

        BookingStatusMachine.validateTransition(booking.getStatus(), BookingStatus.REJECTED);

        String prevStatus = booking.getStatus().name();
        booking.setStatus(BookingStatus.REJECTED);
        booking.setRejectionReason(reason);
        Booking saved = bookingRepository.save(booking);

        User owner = booking.getProduct().getOwner();
        BookingEvent event = new BookingEvent(
                UUID.randomUUID(),
                saved,
                owner,
                prevStatus,
                BookingStatus.REJECTED.name(),
                "Owner rejected request: " + reason
        );
        eventRepository.save(event);

        auditService.logAction(ownerId, "BOOKING_REJECTED", "Booking", bookingId, "{\"reason\":\"" + reason + "\"}");

        List<BookingEvent> allEvents = eventRepository.findByBooking_BookingIdOrderByCreatedAtAsc(bookingId);
        return toDetailDto(saved, allEvents);
    }

    @Transactional
    public BookingDetailDto handoverItem(UUID bookingId, UUID userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        boolean isRenter = booking.getRenter().getUserId().equals(userId);
        boolean isOwner = booking.getProduct().getOwner().getUserId().equals(userId);
        if (!isRenter && !isOwner) {
            throw new UnauthorizedActionException("Only renter or owner can confirm handover");
        }

        BookingStatusMachine.validateTransition(booking.getStatus(), BookingStatus.ACTIVE);

        String prevStatus = booking.getStatus().name();
        booking.setStatus(BookingStatus.ACTIVE);
        Booking saved = bookingRepository.save(booking);

        User actor = isOwner ? booking.getProduct().getOwner() : booking.getRenter();
        BookingEvent event = new BookingEvent(
                UUID.randomUUID(),
                saved,
                actor,
                prevStatus,
                BookingStatus.ACTIVE.name(),
                "Pickup / handover completed. Rental is now active."
        );
        eventRepository.save(event);

        auditService.logAction(userId, "RENTAL_ACTIVATED", "Booking", bookingId, "{}");

        List<BookingEvent> allEvents = eventRepository.findByBooking_BookingIdOrderByCreatedAtAsc(bookingId);
        return toDetailDto(saved, allEvents);
    }

    @Transactional
    public BookingDetailDto returnItem(UUID bookingId, UUID userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        boolean isRenter = booking.getRenter().getUserId().equals(userId);
        boolean isOwner = booking.getProduct().getOwner().getUserId().equals(userId);
        if (!isRenter && !isOwner) {
            throw new UnauthorizedActionException("Only renter or owner can confirm return");
        }

        BookingStatusMachine.validateTransition(booking.getStatus(), BookingStatus.COMPLETED);

        String prevStatus = booking.getStatus().name();
        booking.setStatus(BookingStatus.COMPLETED);
        Booking saved = bookingRepository.save(booking);

        User actor = isOwner ? booking.getProduct().getOwner() : booking.getRenter();
        BookingEvent event = new BookingEvent(
                UUID.randomUUID(),
                saved,
                actor,
                prevStatus,
                BookingStatus.COMPLETED.name(),
                "Item returned. Rental completed. Security deposit released."
        );
        eventRepository.save(event);

        auditService.logAction(userId, "RENTAL_COMPLETED", "Booking", bookingId, "{}");

        List<BookingEvent> allEvents = eventRepository.findByBooking_BookingIdOrderByCreatedAtAsc(bookingId);
        return toDetailDto(saved, allEvents);
    }

    @Transactional
    public BookingDetailDto cancelBooking(UUID bookingId, UUID userId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        boolean isRenter = booking.getRenter().getUserId().equals(userId);
        boolean isOwner = booking.getProduct().getOwner().getUserId().equals(userId);
        if (!isRenter && !isOwner) {
            throw new UnauthorizedActionException("Not authorized to cancel this booking");
        }

        BookingStatusMachine.validateTransition(booking.getStatus(), BookingStatus.CANCELLED);

        String prevStatus = booking.getStatus().name();
        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancellationReason(reason);
        Booking saved = bookingRepository.save(booking);

        User actor = isRenter ? booking.getRenter() : booking.getProduct().getOwner();
        BookingEvent event = new BookingEvent(
                UUID.randomUUID(),
                saved,
                actor,
                prevStatus,
                BookingStatus.CANCELLED.name(),
                "Booking cancelled by " + (isRenter ? "renter" : "owner") + ": " + reason
        );
        eventRepository.save(event);

        auditService.logAction(userId, "BOOKING_CANCELLED", "Booking", bookingId, "{\"reason\":\"" + reason + "\"}");

        List<BookingEvent> allEvents = eventRepository.findByBooking_BookingIdOrderByCreatedAtAsc(bookingId);
        return toDetailDto(saved, allEvents);
    }

    @Transactional(readOnly = true)
    public BookingDetailDto getBookingDetail(UUID bookingId, UUID userId, boolean isAdmin) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        boolean isRenter = booking.getRenter().getUserId().equals(userId);
        boolean isOwner = booking.getProduct().getOwner().getUserId().equals(userId);
        if (!isRenter && !isOwner && !isAdmin) {
            throw new UnauthorizedActionException("Access denied to this booking details");
        }

        List<BookingEvent> events = eventRepository.findByBooking_BookingIdOrderByCreatedAtAsc(bookingId);
        return toDetailDto(booking, events);
    }

    @Transactional(readOnly = true)
    public List<BookingSummaryDto> getRenterBookings(UUID renterId) {
        return bookingRepository.findByRenter_UserIdOrderByCreatedAtDesc(renterId)
                .stream()
                .map(this::toSummaryDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BookingSummaryDto> getOwnerBookings(UUID ownerId) {
        return bookingRepository.findByProduct_Owner_UserIdOrderByCreatedAtDesc(ownerId)
                .stream()
                .map(this::toSummaryDto)
                .collect(Collectors.toList());
    }

    private BookingSummaryDto toSummaryDto(Booking b) {
        String primaryImage = b.getProduct().getImages().isEmpty() ? null :
                "/api/v1/media/" + b.getProduct().getImages().get(0).getObjectKey();

        return new BookingSummaryDto(
                b.getBookingId(),
                b.getProduct().getProductId(),
                b.getProduct().getTitle(),
                primaryImage,
                b.getRenter().getUserId(),
                b.getRenter().getName(),
                b.getProduct().getOwner().getUserId(),
                b.getProduct().getOwner().getName(),
                b.getStartDate(),
                b.getEndDate(),
                b.getTotal(),
                b.getCurrency(),
                b.getStatus(),
                b.getCreatedAt()
        );
    }

    private BookingDetailDto toDetailDto(Booking b, List<BookingEvent> events) {
        String primaryImage = b.getProduct().getImages().isEmpty() ? null :
                "/api/v1/media/" + b.getProduct().getImages().get(0).getObjectKey();

        List<BookingEventDto> eventDtos = events.stream()
                .map(e -> new BookingEventDto(
                        e.getEventId(),
                        e.getActor().getName(),
                        e.getPreviousStatus(),
                        e.getNewStatus(),
                        e.getNote(),
                        e.getCreatedAt()
                ))
                .collect(Collectors.toList());

        return new BookingDetailDto(
                b.getBookingId(),
                b.getProduct().getProductId(),
                b.getProduct().getTitle(),
                primaryImage,
                b.getProduct().getOwner().getUserId(),
                b.getProduct().getOwner().getName(),
                b.getRenter().getUserId(),
                b.getRenter().getName(),
                b.getStartDate(),
                b.getEndDate(),
                b.getRentalAmount(),
                b.getDeposit(),
                b.getPlatformFee(),
                b.getTax(),
                b.getTotal(),
                b.getCurrency(),
                b.getStatus(),
                b.getRejectionReason(),
                b.getCancellationReason(),
                b.getExpiresAt(),
                b.getCreatedAt(),
                b.getUpdatedAt(),
                eventDtos
        );
    }
}
