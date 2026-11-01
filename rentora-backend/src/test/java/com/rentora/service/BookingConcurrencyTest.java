package com.rentora.service;

import com.rentora.domain.Product;
import com.rentora.domain.ProductStatus;
import com.rentora.domain.User;
import com.rentora.dto.BookingCreateRequest;
import com.rentora.dto.BookingDetailDto;
import com.rentora.exception.BookingConflictException;
import com.rentora.repository.ProductRepository;
import com.rentora.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
public class BookingConcurrencyTest {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Test
    @DisplayName("TC-04: Concurrent booking attempts on overlapping dates must allow exactly one confirmation")
    void testConcurrentOverlappingBookings() throws InterruptedException {
        // Find an active demo product
        List<Product> products = productRepository.findAll();
        Product product = products.stream()
                .filter(p -> p.getStatus() == ProductStatus.ACTIVE)
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("No active product found for test"));

        User renter = userRepository.findByEmailIgnoreCase("renter@rentora.local")
                .orElseThrow(() -> new IllegalStateException("Demo renter not found"));

        int threadCount = 10;
        ExecutorService executor = Executors.newFixedThreadPool(threadCount);
        CountDownLatch startSignal = new CountDownLatch(1);
        CountDownLatch doneSignal = new CountDownLatch(threadCount);

        AtomicInteger successCount = new AtomicInteger(0);
        AtomicInteger conflictCount = new AtomicInteger(0);
        AtomicInteger otherErrors = new AtomicInteger(0);

        LocalDate startDate = LocalDate.now().plusDays(30);
        LocalDate endDate = startDate.plusDays(4);

        for (int i = 0; i < threadCount; i++) {
            executor.submit(() -> {
                try {
                    startSignal.await(); // Synchronize all threads to fire at the exact same instant
                    BookingCreateRequest req = new BookingCreateRequest(product.getProductId(), startDate, endDate);
                    BookingDetailDto res = bookingService.createBooking(req, renter.getUserId());
                    if (res != null) {
                        successCount.incrementAndGet();
                    }
                } catch (BookingConflictException e) {
                    conflictCount.incrementAndGet();
                } catch (Exception e) {
                    otherErrors.incrementAndGet();
                } finally {
                    doneSignal.countDown();
                }
            });
        }

        // Release all threads simultaneously
        startSignal.countDown();
        boolean finished = doneSignal.await(15, TimeUnit.SECONDS);
        executor.shutdown();

        assertEquals(true, finished, "Concurrent executions did not finish within timeout");
        assertEquals(0, otherErrors.get(), "Unexpected non-conflict errors occurred");
        assertEquals(1, successCount.get(), "Exactly one booking request must succeed under concurrency");
        assertEquals(threadCount - 1, conflictCount.get(), "All other concurrent overlapping requests must receive 409 Conflict");
    }
}
