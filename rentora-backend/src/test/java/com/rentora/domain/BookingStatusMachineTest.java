package com.rentora.domain;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class BookingStatusMachineTest {

    @Test
    @DisplayName("Should validate standard happy-path booking transitions")
    void shouldValidateStandardTransitions() {
        assertTrue(BookingStatusMachine.isValidTransition(BookingStatus.REQUESTED, BookingStatus.APPROVED));
        assertTrue(BookingStatusMachine.isValidTransition(BookingStatus.APPROVED, BookingStatus.PAID));
        assertTrue(BookingStatusMachine.isValidTransition(BookingStatus.PAID, BookingStatus.ACTIVE));
        assertTrue(BookingStatusMachine.isValidTransition(BookingStatus.ACTIVE, BookingStatus.COMPLETED));
    }

    @Test
    @DisplayName("Should validate cancellation from early stages")
    void shouldValidateCancellations() {
        assertTrue(BookingStatusMachine.isValidTransition(BookingStatus.REQUESTED, BookingStatus.CANCELLED));
        assertTrue(BookingStatusMachine.isValidTransition(BookingStatus.APPROVED, BookingStatus.CANCELLED));
        assertTrue(BookingStatusMachine.isValidTransition(BookingStatus.PAID, BookingStatus.CANCELLED));
    }

    @Test
    @DisplayName("Should reject illegal state jumps")
    void shouldRejectIllegalTransitions() {
        // Cannot jump directly from REQUESTED to ACTIVE or COMPLETED without approval & payment
        assertFalse(BookingStatusMachine.isValidTransition(BookingStatus.REQUESTED, BookingStatus.ACTIVE));
        assertFalse(BookingStatusMachine.isValidTransition(BookingStatus.REQUESTED, BookingStatus.COMPLETED));

        // Terminal state COMPLETED cannot transition to anything
        assertFalse(BookingStatusMachine.isValidTransition(BookingStatus.COMPLETED, BookingStatus.ACTIVE));
        assertFalse(BookingStatusMachine.isValidTransition(BookingStatus.COMPLETED, BookingStatus.CANCELLED));

        assertThrows(IllegalStateException.class, () ->
                BookingStatusMachine.validateTransition(BookingStatus.REQUESTED, BookingStatus.COMPLETED));
    }
}
