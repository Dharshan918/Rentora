package com.rentora.service;

import com.rentora.domain.Coupon;
import com.rentora.domain.CouponRedemption;
import com.rentora.dto.CouponApplyResultDto;
import com.rentora.dto.CouponResponseDto;
import com.rentora.dto.CouponValidateRequest;
import com.rentora.exception.BadRequestException;
import com.rentora.repository.CouponRedemptionRepository;
import com.rentora.repository.CouponRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CouponService {

    private final CouponRepository couponRepository;
    private final CouponRedemptionRepository redemptionRepository;

    public CouponService(CouponRepository couponRepository, CouponRedemptionRepository redemptionRepository) {
        this.couponRepository = couponRepository;
        this.redemptionRepository = redemptionRepository;
    }

    @Transactional(readOnly = true)
    public List<CouponResponseDto> getActiveCoupons() {
        return couponRepository.findByIsActiveTrue().stream()
                .map(c -> new CouponResponseDto(
                        c.getCouponId(),
                        c.getCode(),
                        c.getDescription(),
                        c.getDiscountType(),
                        c.getDiscountValue(),
                        c.getMinCartValue(),
                        c.getMaxDiscount()
                ))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CouponApplyResultDto validateCoupon(CouponValidateRequest request, UUID userId) {
        String code = request.code().trim().toUpperCase();
        BigDecimal cartAmount = request.cartAmount();

        Optional<Coupon> opt = couponRepository.findByCodeIgnoreCaseAndIsActiveTrue(code);
        if (opt.isEmpty()) {
            return new CouponApplyResultDto(false, code, BigDecimal.ZERO, cartAmount, "Invalid coupon code");
        }

        Coupon coupon = opt.get();

        // 1. Check expiration
        Instant now = Instant.now();
        if (coupon.getStartDate() != null && now.isBefore(coupon.getStartDate())) {
            return new CouponApplyResultDto(false, code, BigDecimal.ZERO, cartAmount, "Coupon is not yet active");
        }
        if (coupon.getEndDate() != null && now.isAfter(coupon.getEndDate())) {
            return new CouponApplyResultDto(false, code, BigDecimal.ZERO, cartAmount, "Coupon has expired");
        }

        // 2. Check total usage limit
        if (coupon.getUsedCount() >= coupon.getUsageLimit()) {
            return new CouponApplyResultDto(false, code, BigDecimal.ZERO, cartAmount, "Coupon usage limit reached");
        }

        // 3. Check min cart value
        if (cartAmount.compareTo(coupon.getMinCartValue()) < 0) {
            return new CouponApplyResultDto(
                    false, code, BigDecimal.ZERO, cartAmount,
                    "Cart value must be at least ₹" + coupon.getMinCartValue() + " to use this coupon"
            );
        }

        // 4. Check user redemptions limit (max 1 per user by default)
        if (userId != null) {
            long usedByUser = redemptionRepository.countByCouponAndUserId(coupon, userId);
            if (usedByUser >= 1) {
                return new CouponApplyResultDto(false, code, BigDecimal.ZERO, cartAmount, "You have already used this coupon");
            }
        }

        // 5. Calculate discount amount
        BigDecimal discount;
        if ("PERCENT".equalsIgnoreCase(coupon.getDiscountType())) {
            discount = cartAmount.multiply(coupon.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            if (coupon.getMaxDiscount() != null && discount.compareTo(coupon.getMaxDiscount()) > 0) {
                discount = coupon.getMaxDiscount();
            }
        } else {
            // FLAT discount
            discount = coupon.getDiscountValue();
        }

        if (discount.compareTo(cartAmount) > 0) {
            discount = cartAmount;
        }

        BigDecimal newTotal = cartAmount.subtract(discount);
        return new CouponApplyResultDto(true, code, discount, newTotal, "Coupon applied successfully!");
    }

    @Transactional
    public CouponRedemption redeemCoupon(String code, BigDecimal cartAmount, UUID userId, UUID orderId) {
        CouponApplyResultDto validation = validateCoupon(new CouponValidateRequest(code, cartAmount), userId);
        if (!validation.valid()) {
            throw new BadRequestException(validation.message());
        }

        Coupon coupon = couponRepository.findByCodeIgnoreCaseAndIsActiveTrue(code.trim().toUpperCase())
                .orElseThrow(() -> new BadRequestException("Coupon not found"));

        coupon.setUsedCount(coupon.getUsedCount() + 1);
        couponRepository.save(coupon);

        CouponRedemption redemption = new CouponRedemption(coupon, userId, orderId, validation.discountAmount());
        return redemptionRepository.save(redemption);
    }
}
