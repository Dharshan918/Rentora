package com.rentora.repository;

import com.rentora.domain.Booking;
import com.rentora.domain.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BookingRepository extends JpaRepository<Booking, UUID> {

    List<Booking> findByRenter_UserIdOrderByCreatedAtDesc(UUID renterId);

    List<Booking> findByProduct_Owner_UserIdOrderByCreatedAtDesc(UUID ownerId);

    Page<Booking> findByRenter_UserId(UUID renterId, Pageable pageable);

    Page<Booking> findByProduct_Owner_UserId(UUID ownerId, Pageable pageable);

    @Query("SELECT COUNT(b) FROM Booking b " +
           "WHERE b.product.productId = :productId " +
           "  AND b.status IN :statuses " +
           "  AND NOT (b.endDate <= :startDate OR b.startDate >= :endDate)")
    long countOverlappingBookings(@Param("productId") UUID productId,
                                  @Param("startDate") LocalDate startDate,
                                  @Param("endDate") LocalDate endDate,
                                  @Param("statuses") Collection<BookingStatus> statuses);

    @Query("SELECT COUNT(b) FROM Booking b " +
           "WHERE b.product.productId = :productId " +
           "  AND b.bookingId <> :excludeBookingId " +
           "  AND b.status IN :statuses " +
           "  AND NOT (b.endDate <= :startDate OR b.startDate >= :endDate)")
    long countOverlappingBookingsExcluding(@Param("productId") UUID productId,
                                          @Param("excludeBookingId") UUID excludeBookingId,
                                          @Param("startDate") LocalDate startDate,
                                          @Param("endDate") LocalDate endDate,
                                          @Param("statuses") Collection<BookingStatus> statuses);

    List<Booking> findByProduct_ProductIdAndStatusIn(UUID productId, Collection<BookingStatus> statuses);

    @Query("SELECT COUNT(b) FROM Booking b " +
           "WHERE b.product.productId = :productId " +
           "  AND b.status IN :statuses " +
           "  AND b.createdAt >= :after")
    long countRecentBookingsForProduct(@Param("productId") UUID productId,
                                       @Param("statuses") Collection<BookingStatus> statuses,
                                       @Param("after") java.time.Instant after);
}
