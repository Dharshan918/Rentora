package com.rentora.domain;

import java.util.Map;
import java.util.Set;

public class ProductStatusMachine {

    private static final Map<ProductStatus, Set<ProductStatus>> ALLOWED_TRANSITIONS = Map.of(
            ProductStatus.DRAFT, Set.of(ProductStatus.PENDING_REVIEW, ProductStatus.ACTIVE),
            ProductStatus.PENDING_REVIEW, Set.of(ProductStatus.ACTIVE, ProductStatus.REJECTED, ProductStatus.DRAFT),
            ProductStatus.ACTIVE, Set.of(ProductStatus.PAUSED, ProductStatus.DRAFT),
            ProductStatus.PAUSED, Set.of(ProductStatus.ACTIVE, ProductStatus.DRAFT),
            ProductStatus.REJECTED, Set.of(ProductStatus.DRAFT)
    );

    public static boolean canTransition(ProductStatus from, ProductStatus to) {
        if (from == null || to == null) {
            return false;
        }
        if (from == to) {
            return true;
        }
        Set<ProductStatus> targets = ALLOWED_TRANSITIONS.get(from);
        return targets != null && targets.contains(to);
    }

    public static void validateTransition(ProductStatus from, ProductStatus to) {
        if (!canTransition(from, to)) {
            throw new IllegalStateException(
                    String.format("Invalid product status transition from %s to %s", from, to)
            );
        }
    }
}
