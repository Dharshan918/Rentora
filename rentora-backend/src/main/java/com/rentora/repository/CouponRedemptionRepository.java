package com.rentora.repository;

import com.rentora.domain.Coupon;
import com.rentora.domain.CouponRedemption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CouponRedemptionRepository extends JpaRepository<CouponRedemption, UUID> {
    long countByCouponAndUserId(Coupon coupon, UUID userId);
    List<CouponRedemption> findByUserIdOrderByCreatedAtDesc(UUID userId);
}
