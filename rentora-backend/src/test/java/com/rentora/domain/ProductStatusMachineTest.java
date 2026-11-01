package com.rentora.domain;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class ProductStatusMachineTest {

    @Test
    @DisplayName("Valid transitions succeed without exception")
    public void testValidTransitions() {
        assertTrue(ProductStatusMachine.canTransition(ProductStatus.DRAFT, ProductStatus.PENDING_REVIEW));
        assertTrue(ProductStatusMachine.canTransition(ProductStatus.DRAFT, ProductStatus.ACTIVE));
        assertTrue(ProductStatusMachine.canTransition(ProductStatus.PENDING_REVIEW, ProductStatus.ACTIVE));
        assertTrue(ProductStatusMachine.canTransition(ProductStatus.PENDING_REVIEW, ProductStatus.REJECTED));
        assertTrue(ProductStatusMachine.canTransition(ProductStatus.PENDING_REVIEW, ProductStatus.DRAFT));
        assertTrue(ProductStatusMachine.canTransition(ProductStatus.ACTIVE, ProductStatus.PAUSED));
        assertTrue(ProductStatusMachine.canTransition(ProductStatus.PAUSED, ProductStatus.ACTIVE));
        assertTrue(ProductStatusMachine.canTransition(ProductStatus.REJECTED, ProductStatus.DRAFT));

        assertDoesNotThrow(() -> ProductStatusMachine.validateTransition(ProductStatus.DRAFT, ProductStatus.PENDING_REVIEW));
        assertDoesNotThrow(() -> ProductStatusMachine.validateTransition(ProductStatus.PENDING_REVIEW, ProductStatus.ACTIVE));
    }

    @Test
    @DisplayName("Invalid transitions throw IllegalStateException")
    public void testInvalidTransitionsThrow() {
        assertFalse(ProductStatusMachine.canTransition(ProductStatus.REJECTED, ProductStatus.ACTIVE));
        assertFalse(ProductStatusMachine.canTransition(ProductStatus.DRAFT, ProductStatus.PAUSED));
        assertFalse(ProductStatusMachine.canTransition(ProductStatus.PENDING_REVIEW, ProductStatus.PAUSED));

        assertThrows(IllegalStateException.class, () ->
                ProductStatusMachine.validateTransition(ProductStatus.REJECTED, ProductStatus.ACTIVE));
        assertThrows(IllegalStateException.class, () ->
                ProductStatusMachine.validateTransition(ProductStatus.DRAFT, ProductStatus.PAUSED));
    }
}
