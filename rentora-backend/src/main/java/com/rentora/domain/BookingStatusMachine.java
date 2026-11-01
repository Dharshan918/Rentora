package com.rentora.domain;

import java.util.Collections;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

public final class BookingStatusMachine {

    private static final Map<BookingStatus, Set<BookingStatus>> ALLOWED_TRANSITIONS = new EnumMap<>(BookingStatus.class);

    static {
        // REQUESTED -> APPROVED, REJECTED, CANCELLED
        ALLOWED_TRANSITIONS.put(BookingStatus.REQUESTED, EnumSet.of(
                BookingStatus.APPROVED,
                BookingStatus.REJECTED,
                BookingStatus.CANCELLED
        ));

        // APPROVED -> PAID, CANCELLED
        ALLOWED_TRANSITIONS.put(BookingStatus.APPROVED, EnumSet.of(
                BookingStatus.PAID,
                BookingStatus.CANCELLED
        ));

        // PAID -> ACTIVE (handover confirmed), CANCELLED (cancellation before handover), DISPUTED
        ALLOWED_TRANSITIONS.put(BookingStatus.PAID, EnumSet.of(
                BookingStatus.ACTIVE,
                BookingStatus.CANCELLED,
                BookingStatus.DISPUTED
        ));

        // ACTIVE -> COMPLETED (return verified), DISPUTED
        ALLOWED_TRANSITIONS.put(BookingStatus.ACTIVE, EnumSet.of(
                BookingStatus.COMPLETED,
                BookingStatus.DISPUTED
        ));

        // DISPUTED -> COMPLETED, CANCELLED
        ALLOWED_TRANSITIONS.put(BookingStatus.DISPUTED, EnumSet.of(
                BookingStatus.COMPLETED,
                BookingStatus.CANCELLED
        ));

        // Terminal states
        ALLOWED_TRANSITIONS.put(BookingStatus.REJECTED, Collections.emptySet());
        ALLOWED_TRANSITIONS.put(BookingStatus.COMPLETED, Collections.emptySet());
        ALLOWED_TRANSITIONS.put(BookingStatus.CANCELLED, Collections.emptySet());
    }

    private BookingStatusMachine() {}

    public static boolean isValidTransition(BookingStatus from, BookingStatus to) {
        if (from == null || to == null) return false;
        if (from == to) return true;
        Set<BookingStatus> allowed = ALLOWED_TRANSITIONS.get(from);
        return allowed != null && allowed.contains(to);
    }

    public static void validateTransition(BookingStatus from, BookingStatus to) {
        if (!isValidTransition(from, to)) {
            throw new IllegalStateException("Illegal booking status transition from " + from + " to " + to);
        }
    }
}
