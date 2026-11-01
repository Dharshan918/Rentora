package com.rentora.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rentora.domain.*;
import com.rentora.exception.UnauthorizedActionException;
import com.rentora.repository.BookingEventRepository;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.PaymentRepository;
import com.rentora.service.payment.MockPaymentGateway;
import com.rentora.service.payment.RazorpayPaymentGateway;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PaymentWebhookTest {

    private PaymentRepository paymentRepository;
    private BookingRepository bookingRepository;
    private BookingEventRepository eventRepository;
    private RazorpayPaymentGateway razorpayGateway;
    private MockPaymentGateway mockGateway;
    private AuditService auditService;
    private PaymentService paymentService;

    @BeforeEach
    void setUp() {
        paymentRepository = mock(PaymentRepository.class);
        bookingRepository = mock(BookingRepository.class);
        eventRepository = mock(BookingEventRepository.class);
        razorpayGateway = mock(RazorpayPaymentGateway.class);
        mockGateway = new MockPaymentGateway();
        auditService = mock(AuditService.class);

        paymentService = new PaymentService(
                paymentRepository,
                bookingRepository,
                eventRepository,
                razorpayGateway,
                mockGateway,
                auditService,
                new ObjectMapper()
        );
    }

    @Test
    @DisplayName("TC-06: Should reject webhook with invalid signature")
    void shouldRejectInvalidSignature() {
        String payload = "{\"orderId\":\"order_mock_123\"}";
        String invalidSig = "invalid_tampered_signature";

        assertThrows(UnauthorizedActionException.class, () ->
                paymentService.processWebhook("MOCK", payload, invalidSig));

        verify(paymentRepository, never()).save(any());
    }

    @Test
    @DisplayName("TC-05: Repeated webhook should be idempotent and not duplicate status transitions")
    void shouldHandleDuplicateWebhookIdempotently() {
        String orderId = "order_mock_test_123";
        String payload = "{\"orderId\":\"" + orderId + "\"}";
        String validSig = mockGateway.computeHmac(payload, "mock_secret_key_rentora_sandbox_2026");

        User renter = new User(UUID.randomUUID(), "Renter", "r@rentora.local", "hash", "+919999999999", "ROLE_RENTER", "ACTIVE");
        User owner = new User(UUID.randomUUID(), "Owner", "o@rentora.local", "hash", "+919999999998", "ROLE_OWNER", "ACTIVE");
        Product product = new Product(UUID.randomUUID(), owner, null, "Item", "Desc", ProductCondition.GOOD,
                new BigDecimal("500.00"), new BigDecimal("1000.00"), "INR", "BLR", "Area", new BigDecimal("12.0"), new BigDecimal("77.0"), null);
        Booking booking = new Booking(UUID.randomUUID(), product, renter, LocalDate.now().plusDays(1), LocalDate.now().plusDays(2),
                new BigDecimal("500.00"), new BigDecimal("1000.00"), new BigDecimal("50.00"), new BigDecimal("99.00"),
                new BigDecimal("1649.00"), "INR", BookingStatus.PAID, Instant.now().plusSeconds(3600));

        Payment payment = new Payment(UUID.randomUUID(), booking, PaymentProvider.MOCK, orderId, new BigDecimal("1649.00"), "INR", "idem_key");
        // Payment is ALREADY in SUCCESS status
        payment.setStatus(PaymentStatus.SUCCESS);

        when(paymentRepository.findByProviderOrderId(orderId)).thenReturn(Optional.of(payment));

        // Process duplicate webhook
        paymentService.processWebhook("MOCK", payload, validSig);

        // Verification: payment status wasn't modified or saved again, no duplicate booking event created
        verify(eventRepository, never()).save(any());
    }
}
