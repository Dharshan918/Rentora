package com.rentora.service;

import com.rentora.domain.Product;
import com.rentora.dto.PriceQuoteDto;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Service
public class PricingService {

    public static final BigDecimal PLATFORM_FEE_RATE = new BigDecimal("0.10"); // 10%
    public static final BigDecimal GST_RATE = new BigDecimal("0.18");           // 18%

    public PriceQuoteDto calculateQuote(Product product, LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException("Start date and end date must not be null");
        }
        if (!endDate.isAfter(startDate)) {
            throw new IllegalArgumentException("End date must be after start date");
        }

        long days = ChronoUnit.DAYS.between(startDate, endDate);
        if (days < 1) {
            days = 1;
        }

        BigDecimal dailyPrice = product.getDailyPrice();
        BigDecimal rentalAmount = dailyPrice.multiply(BigDecimal.valueOf(days)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal deposit = product.getDeposit().setScale(2, RoundingMode.HALF_UP);

        BigDecimal platformFee = rentalAmount.multiply(PLATFORM_FEE_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal taxableAmount = rentalAmount.add(platformFee);
        BigDecimal tax = taxableAmount.multiply(GST_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = rentalAmount.add(deposit).add(platformFee).add(tax).setScale(2, RoundingMode.HALF_UP);

        return new PriceQuoteDto(
                product.getProductId(),
                startDate,
                endDate,
                days,
                dailyPrice,
                rentalAmount,
                deposit,
                platformFee,
                tax,
                total,
                product.getCurrency()
        );
    }
}
