package com.rentora.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rentora.domain.*;
import com.rentora.dto.PaymentConfirmDto;
import com.rentora.dto.PaymentConfirmRequest;
import com.rentora.dto.PaymentOrderDto;
import com.rentora.dto.PaymentOrderRequest;
import com.rentora.exception.BookingConflictException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.exception.UnauthorizedActionException;
import com.rentora.repository.BookingEventRepository;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.PaymentRepository;
import com.rentora.service.payment.MockPaymentGateway;
import com.rentora.service.payment.PaymentGateway;
import com.rentora.service.payment.RazorpayPaymentGateway;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final BookingEventRepository eventRepository;
    private final RazorpayPaymentGateway razorpayGateway;
    private final MockPaymentGateway mockGateway;
    private final AuditService auditService;
    private final ObjectMapper objectMapper;

    public PaymentService(PaymentRepository paymentRepository,
                          BookingRepository bookingRepository,
                          BookingEventRepository eventRepository,
                          RazorpayPaymentGateway razorpayGateway,
                          MockPaymentGateway mockGateway,
                          AuditService auditService,
                          ObjectMapper objectMapper) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.razorpayGateway = razorpayGateway;
        this.mockGateway = mockGateway;
        this.auditService = auditService;
        this.objectMapper = objectMapper;
    }

    private PaymentGateway getGateway(PaymentProvider provider) {
        if (provider == PaymentProvider.MOCK) {
            return mockGateway;
        }
        return razorpayGateway;
    }

    @Transactional
    public PaymentOrderDto createOrder(PaymentOrderRequest request, UUID renterId) {
        Booking booking = bookingRepository.findById(request.bookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getRenter().getUserId().equals(renterId)) {
            throw new UnauthorizedActionException("Only the booking renter can initiate payment");
        }

        if (booking.getStatus() != BookingStatus.APPROVED && booking.getStatus() != BookingStatus.REQUESTED) {
            throw new IllegalStateException("Booking must be in REQUESTED or APPROVED status to pay");
        }

        PaymentProvider provider = request.provider() != null ? request.provider() : PaymentProvider.RAZORPAY;
        PaymentGateway gateway = getGateway(provider);

        // Check if there is already an active pending payment for this booking
        List<Payment> existingPayments = paymentRepository.findByBooking_BookingIdOrderByCreatedAtDesc(booking.getBookingId());
        Optional<Payment> pendingPayment = existingPayments.stream()
                .filter(p -> p.getStatus() == PaymentStatus.PENDING && p.getProvider() == provider)
                .findFirst();

        if (pendingPayment.isPresent()) {
            Payment p = pendingPayment.get();
            return new PaymentOrderDto(
                    p.getPaymentId(),
                    booking.getBookingId(),
                    p.getProvider().name(),
                    p.getProviderOrderId(),
                    p.getAmount(),
                    p.getCurrency(),
                    gateway.getKeyId(),
                    "Rental of " + booking.getProduct().getTitle()
            );
        }

        String idempotencyKey = "pay_" + booking.getBookingId() + "_" + System.currentTimeMillis();
        String providerOrderId = gateway.createOrder(
                booking.getBookingId(),
                booking.getTotal(),
                booking.getCurrency(),
                "rcpt_" + booking.getBookingId().toString().substring(0, 8)
        );

        UUID paymentId = UUID.randomUUID();
        Payment payment = new Payment(
                paymentId,
                booking,
                provider,
                providerOrderId,
                booking.getTotal(),
                booking.getCurrency(),
                idempotencyKey
        );

        Payment saved = paymentRepository.save(payment);

        auditService.logAction(
                renterId,
                "PAYMENT_ORDER_CREATED",
                "Payment",
                paymentId,
                "{\"bookingId\":\"" + booking.getBookingId() + "\",\"orderId\":\"" + providerOrderId + "\"}"
        );

        return new PaymentOrderDto(
                saved.getPaymentId(),
                booking.getBookingId(),
                saved.getProvider().name(),
                saved.getProviderOrderId(),
                saved.getAmount(),
                saved.getCurrency(),
                gateway.getKeyId(),
                "Rental of " + booking.getProduct().getTitle()
        );
    }

    @Transactional
    public PaymentConfirmDto confirmPayment(PaymentConfirmRequest request, UUID renterId) {
        Booking booking = bookingRepository.findById(request.bookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getRenter().getUserId().equals(renterId)) {
            throw new UnauthorizedActionException("Not authorized to confirm this payment");
        }

        Payment payment = paymentRepository.findByProviderOrderId(request.providerOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found for order: " + request.providerOrderId()));

        // TC-05 Idempotency check: if already SUCCESS, return OK immediately without repeating transitions
        if (payment.getStatus() == PaymentStatus.SUCCESS && booking.getStatus() == BookingStatus.PAID) {
            return new PaymentConfirmDto(payment.getPaymentId(), booking.getBookingId(), PaymentStatus.SUCCESS, "Payment already verified");
        }

        // TC-06 Signature verification
        PaymentGateway gateway = getGateway(payment.getProvider());
        boolean validSignature = gateway.verifySignature(request.providerOrderId(), request.providerPaymentId(), request.signature());
        if (!validSignature) {
            auditService.logAction(renterId, "PAYMENT_SIGNATURE_TAMPERED", "Payment", payment.getPaymentId(),
                    "{\"orderId\":\"" + request.providerOrderId() + "\"}");
            throw new IllegalArgumentException("Invalid payment signature");
        }

        // Revalidate date availability atomically before final confirmation (SRS §6.1)
        long overlap = bookingRepository.countOverlappingBookingsExcluding(
                booking.getProduct().getProductId(),
                booking.getBookingId(),
                booking.getStartDate(),
                booking.getEndDate(),
                Set.of(BookingStatus.PAID, BookingStatus.ACTIVE)
        );
        if (overlap > 0) {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setErrorMessage("Dates conflicted with another verified reservation");
            paymentRepository.save(payment);
            throw new BookingConflictException("Reservation could not be confirmed: dates are no longer available");
        }

        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setProviderPaymentId(request.providerPaymentId());
        payment.setSignature(request.signature());
        paymentRepository.save(payment);

        String prevStatus = booking.getStatus().name();
        booking.setStatus(BookingStatus.PAID);
        bookingRepository.save(booking);

        BookingEvent event = new BookingEvent(
                UUID.randomUUID(),
                booking,
                booking.getRenter(),
                prevStatus,
                BookingStatus.PAID.name(),
                "Payment successfully verified via " + payment.getProvider().name() + " (" + request.providerPaymentId() + ")"
        );
        eventRepository.save(event);

        auditService.logAction(
                renterId,
                "PAYMENT_SUCCESS",
                "Payment",
                payment.getPaymentId(),
                "{\"bookingId\":\"" + booking.getBookingId() + "\",\"paymentId\":\"" + request.providerPaymentId() + "\"}"
        );

        return new PaymentConfirmDto(payment.getPaymentId(), booking.getBookingId(), PaymentStatus.SUCCESS, "Payment confirmed successfully");
    }

    @Transactional
    public void processWebhook(String providerStr, String payload, String signatureHeader) {
        PaymentProvider provider;
        try {
            provider = PaymentProvider.valueOf(providerStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Unsupported payment provider: " + providerStr);
        }

        PaymentGateway gateway = getGateway(provider);

        // TC-06 Webhook signature verification
        if (!gateway.verifyWebhookSignature(payload, signatureHeader)) {
            log.warn("Invalid webhook signature received for provider {}", provider);
            auditService.logAction(null, "WEBHOOK_INVALID_SIGNATURE", "Webhook", null,
                    "{\"provider\":\"" + provider + "\"}");
            throw new UnauthorizedActionException("Invalid webhook signature");
        }

        try {
            JsonNode root = objectMapper.readTree(payload);
            String orderId = null;
            String paymentId = null;

            if (root.has("orderId")) {
                orderId = root.get("orderId").asText();
            } else if (root.has("payload") && root.get("payload").has("payment")) {
                orderId = root.get("payload").get("payment").get("entity").get("order_id").asText();
                paymentId = root.get("payload").get("payment").get("entity").get("id").asText();
            }

            if (orderId == null) {
                log.info("Webhook received with non-order payload, acknowledged");
                return;
            }

            Optional<Payment> optPayment = paymentRepository.findByProviderOrderId(orderId);
            if (optPayment.isEmpty()) {
                log.warn("Payment order not found for webhook orderId {}", orderId);
                return;
            }

            Payment payment = optPayment.get();

            // TC-05 Idempotency check: duplicate webhooks do not repeat state transitions
            if (payment.getStatus() == PaymentStatus.SUCCESS) {
                log.info("Duplicate webhook received for already successful payment order {}", orderId);
                return;
            }

            payment.setStatus(PaymentStatus.SUCCESS);
            if (paymentId != null) {
                payment.setProviderPaymentId(paymentId);
            }
            paymentRepository.save(payment);

            Booking booking = payment.getBooking();
            if (booking.getStatus() != BookingStatus.PAID) {
                String prevStatus = booking.getStatus().name();
                booking.setStatus(BookingStatus.PAID);
                bookingRepository.save(booking);

                BookingEvent event = new BookingEvent(
                        UUID.randomUUID(),
                        booking,
                        booking.getRenter(),
                        prevStatus,
                        BookingStatus.PAID.name(),
                        "Payment verified via webhook from " + provider
                );
                eventRepository.save(event);
            }

            auditService.logAction(null, "WEBHOOK_PAYMENT_PROCESSED", "Payment", payment.getPaymentId(),
                    "{\"orderId\":\"" + orderId + "\"}");

        } catch (Exception e) {
            log.error("Failed to parse payment webhook payload", e);
            throw new RuntimeException("Webhook processing error", e);
        }
    }
}
