package com.rentora.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rentora.domain.Product;
import com.rentora.domain.ProductStatus;
import com.rentora.dto.*;
import com.rentora.repository.ProductRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class BookingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductRepository productRepository;

    private String loginUser(String email, String password) throws Exception {
        LoginRequest req = new LoginRequest(email, password);
        MvcResult res = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("accessToken").asText();
    }

    @Test
    @DisplayName("Should fetch transparent price quote without authentication")
    void shouldGetQuotePublicly() throws Exception {
        Product p = productRepository.findAll().stream()
                .filter(prod -> prod.getStatus() == ProductStatus.ACTIVE)
                .findFirst()
                .orElseThrow();

        PriceQuoteRequest req = new PriceQuoteRequest(
                p.getProductId(),
                LocalDate.now().plusDays(2),
                LocalDate.now().plusDays(5)
        );

        mockMvc.perform(post("/api/v1/bookings/quote")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rentalDays", is(3)))
                .andExpect(jsonPath("$.dailyPrice", notNullValue()))
                .andExpect(jsonPath("$.total", notNullValue()))
                .andExpect(jsonPath("$.tax", notNullValue()))
                .andExpect(jsonPath("$.platformFee", notNullValue()));
    }

    @Test
    @DisplayName("Full rental booking and payment lifecycle: request -> approve -> pay -> handover -> return")
    void fullBookingLifecycle() throws Exception {
        String renterToken = loginUser("renter@rentora.local", "RentoraPass123!");
        String ownerToken = loginUser("owner@rentora.local", "RentoraPass123!");

        Product p = productRepository.findAll().stream()
                .filter(prod -> prod.getStatus() == ProductStatus.ACTIVE)
                .findFirst()
                .orElseThrow();

        LocalDate start = LocalDate.now().plusDays(50);
        LocalDate end = start.plusDays(2);

        // 1. Renter creates booking request
        BookingCreateRequest bookReq = new BookingCreateRequest(p.getProductId(), start, end);
        MvcResult bookRes = mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + renterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bookReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status", is("REQUESTED")))
                .andReturn();

        String bookingId = objectMapper.readTree(bookRes.getResponse().getContentAsString()).get("bookingId").asText();

        // 2. Owner approves request
        mockMvc.perform(post("/api/v1/owner/bookings/" + bookingId + "/approve")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("APPROVED")));

        // 3. Renter creates mock payment order
        PaymentOrderRequest orderReq = new PaymentOrderRequest(java.util.UUID.fromString(bookingId), com.rentora.domain.PaymentProvider.MOCK);
        MvcResult orderRes = mockMvc.perform(post("/api/v1/payments/orders")
                        .header("Authorization", "Bearer " + renterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(orderReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.providerOrderId", notNullValue()))
                .andReturn();

        String providerOrderId = objectMapper.readTree(orderRes.getResponse().getContentAsString()).get("providerOrderId").asText();

        // 4. Renter confirms sandbox payment
        PaymentConfirmRequest confirmReq = new PaymentConfirmRequest(
                java.util.UUID.fromString(bookingId),
                providerOrderId,
                "pay_mock_success_123",
                "test_valid_signature"
        );
        mockMvc.perform(post("/api/v1/payments/confirm")
                        .header("Authorization", "Bearer " + renterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(confirmReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("SUCCESS")));

        // 5. Booking status is now PAID
        mockMvc.perform(get("/api/v1/bookings/" + bookingId)
                        .header("Authorization", "Bearer " + renterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("PAID")));

        // 6. Owner acknowledges handover (pickup) -> ACTIVE
        mockMvc.perform(post("/api/v1/bookings/" + bookingId + "/handover")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("ACTIVE")));

        // 7. Owner acknowledges return -> COMPLETED
        mockMvc.perform(post("/api/v1/bookings/" + bookingId + "/return")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("COMPLETED")));
    }
}
