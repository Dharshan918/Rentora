package com.rentora.service;

import com.rentora.domain.Product;
import com.rentora.domain.ProductPricingTier;
import com.rentora.domain.ProductVariant;
import com.rentora.dto.PriceQuoteDto;
import com.rentora.repository.ProductPricingTierRepository;
import com.rentora.repository.ProductVariantRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class PricingService {

    public static final BigDecimal PLATFORM_FEE_RATE = new BigDecimal("0.10"); // 10%
    public static final BigDecimal GST_RATE = new BigDecimal("0.18");           // 18%
    public static final BigDecimal DAMAGE_PROTECTION_FLAT = new BigDecimal("99.00"); // ₹99 flat waiver

    private final ProductVariantRepository variantRepository;
    private final ProductPricingTierRepository pricingTierRepository;

    public PricingService() {
        this.variantRepository = null;
        this.pricingTierRepository = null;
    }

    public PricingService(ProductVariantRepository variantRepository, ProductPricingTierRepository pricingTierRepository) {
        this.variantRepository = variantRepository;
        this.pricingTierRepository = pricingTierRepository;
    }

    public PriceQuoteDto calculateQuote(Product product, LocalDate startDate, LocalDate endDate) {
        return calculateQuote(product, null, startDate, endDate, false);
    }

    public PriceQuoteDto calculateQuote(Product product, UUID variantId, LocalDate startDate, LocalDate endDate, boolean damageProtection) {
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

        // Determine base daily price and deposit (adjusted by variant if selected)
        BigDecimal dailyPrice = product.getDailyPrice();
        BigDecimal deposit = product.getDeposit().setScale(2, RoundingMode.HALF_UP);

        if (variantId != null && variantRepository != null) {
            Optional<ProductVariant> variantOpt = variantRepository.findById(variantId);
            if (variantOpt.isPresent() && variantOpt.get().getProduct().getProductId().equals(product.getProductId())) {
                dailyPrice = variantOpt.get().getDailyPrice();
                deposit = variantOpt.get().getDeposit().setScale(2, RoundingMode.HALF_UP);
            }
        }

        BigDecimal originalRentalAmount = dailyPrice.multiply(BigDecimal.valueOf(days)).setScale(2, RoundingMode.HALF_UP);

        // Check for duration discounts (FR-30)
        // 1. Check custom product pricing tiers if defined
        BigDecimal discountPercent = BigDecimal.ZERO;
        String appliedTier = null;

        if (pricingTierRepository != null) {
            List<ProductPricingTier> tiers = pricingTierRepository.findByProduct_ProductIdOrderByMinDaysAsc(product.getProductId());
            for (ProductPricingTier tier : tiers) {
                if (days >= tier.getMinDays()) {
                    discountPercent = tier.getDiscountPercentage();
                    appliedTier = tier.getTierLabel();
                }
            }
        }

        // 2. Default platform duration tiers if product has no custom tiers:
        // 30+ days -> 15% discount
        // 7+ days -> 8% discount
        if (discountPercent.compareTo(BigDecimal.ZERO) == 0) {
            if (days >= 30) {
                discountPercent = new BigDecimal("15.00");
                appliedTier = "Monthly Saver (15% Off)";
            } else if (days >= 7) {
                discountPercent = new BigDecimal("8.00");
                appliedTier = "Weekly Saver (8% Off)";
            }
        }

        BigDecimal discountAmount = originalRentalAmount
                .multiply(discountPercent)
                .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);

        BigDecimal netRentalAmount = originalRentalAmount.subtract(discountAmount).setScale(2, RoundingMode.HALF_UP);

        // Platform fee on discounted rental amount
        BigDecimal platformFee = netRentalAmount.multiply(PLATFORM_FEE_RATE).setScale(2, RoundingMode.HALF_UP);

        // Damage protection fee
        BigDecimal damageFee = damageProtection ? DAMAGE_PROTECTION_FLAT : BigDecimal.ZERO;

        // GST 18% on (net rental + platform fee + damage protection)
        BigDecimal taxableAmount = netRentalAmount.add(platformFee).add(damageFee);
        BigDecimal tax = taxableAmount.multiply(GST_RATE).setScale(2, RoundingMode.HALF_UP);

        // Total
        BigDecimal total = netRentalAmount.add(deposit).add(platformFee).add(damageFee).add(tax).setScale(2, RoundingMode.HALF_UP);

        return new PriceQuoteDto(
                product.getProductId(),
                startDate,
                endDate,
                days,
                dailyPrice,
                netRentalAmount,
                deposit,
                platformFee,
                tax,
                total,
                product.getCurrency(),
                originalRentalAmount,
                discountAmount,
                damageFee,
                appliedTier
        );
    }
}
