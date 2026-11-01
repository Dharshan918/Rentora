package com.rentora.repository;

import com.rentora.domain.BookingEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BookingEventRepository extends JpaRepository<BookingEvent, UUID> {
    List<BookingEvent> findByBooking_BookingIdOrderByCreatedAtAsc(UUID bookingId);
}
