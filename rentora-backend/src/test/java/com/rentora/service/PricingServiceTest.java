package com.rentora.service;

import com.rentora.domain.Category;
import com.rentora.domain.Product;
import com.rentora.domain.ProductCondition;
import com.rentora.domain.User;
import com.rentora.dto.PriceQuoteDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class PricingServiceTest {

    private PricingService pricingService;
    private Product product;

    @BeforeEach
    void setUp() {
        pricingService = new PricingService();
        User owner = new User(UUID.randomUUID(), "Owner", "owner@rentora.local", "hash", "+919999999999", "ROLE_OWNER", "ACTIVE");
        Category cat = new Category(UUID.randomUUID(), null, "Tools", "tools", null, null, 1);
        product = new Product(
                UUID.randomUUID(),
                owner,
                cat,
                "Hammer Drill",
                "Powerful drill",
                ProductCondition.LIKE_NEW,
                new BigDecimal("500.00"), // Daily price
                new BigDecimal("2000.00"), // Deposit
                "INR",
                "Bengaluru",
                "Indiranagar",
                new BigDecimal("12.97"),
                new BigDecimal("77.59"),
                "Terms"
        );
    }

    @Test
    @DisplayName("Should calculate transparent quote for 3-day rental accurately")
    void shouldCalculateThreeDayQuote() {
        LocalDate start = LocalDate.now().plusDays(1);
        LocalDate end = start.plusDays(3);

        PriceQuoteDto quote = pricingService.calculateQuote(product, start, end);

        assertEquals(3, quote.rentalDays());
        assertEquals(new BigDecimal("500.00"), quote.dailyPrice());
        assertEquals(new BigDecimal("1500.00"), quote.rentalAmount()); // 500 * 3
        assertEquals(new BigDecimal("2000.00"), quote.deposit());      // 2000
        assertEquals(new BigDecimal("150.00"), quote.platformFee());   // 1500 * 10%
        // Taxable: 1500 + 150 = 1650. 18% of 1650 = 297.00
        assertEquals(new BigDecimal("297.00"), quote.tax());           // 1650 * 18%
        // Total: 1500 + 2000 + 150 + 297 = 3947.00
        assertEquals(new BigDecimal("3947.00"), quote.total());
        assertEquals("INR", quote.currency());
    }

    @Test
    @DisplayName("Should reject invalid date ranges")
    void shouldRejectInvalidDates() {
        LocalDate start = LocalDate.now().plusDays(5);
        LocalDate end = LocalDate.now().plusDays(2); // End before start

        assertThrows(IllegalArgumentException.class, () -> pricingService.calculateQuote(product, start, end));
        assertThrows(IllegalArgumentException.class, () -> pricingService.calculateQuote(product, start, start));
    }
}
