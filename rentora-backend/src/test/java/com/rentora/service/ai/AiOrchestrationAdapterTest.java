package com.rentora.service.ai;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

public class AiOrchestrationAdapterTest {

    @Test
    @DisplayName("Circuit breaker executes action when healthy (CLOSED)")
    void testExecution_Healthy_ReturnsResult() {
        AiOrchestrationAdapter adapter = new AiOrchestrationAdapter(3, 30);

        String result = adapter.executeWithFallback(
                () -> "AI Generated Answer",
                () -> "Fallback Answer"
        );

        assertEquals("AI Generated Answer", result);
        assertEquals(AiOrchestrationAdapter.CircuitState.CLOSED, adapter.getCircuitState());
        assertTrue(adapter.isAvailable());
    }

    @Test
    @DisplayName("Circuit breaker trips OPEN on 3 consecutive failures and fast-fails to fallback")
    void testCircuitBreaker_TripsOpenAfterFailures() {
        AiOrchestrationAdapter adapter = new AiOrchestrationAdapter(3, 30);
        AtomicInteger callCount = new AtomicInteger(0);

        // First 3 failures
        for (int i = 0; i < 3; i++) {
            String result = adapter.executeWithFallback(
                    () -> {
                        callCount.incrementAndGet();
                        throw new RuntimeException("AI Service Down");
                    },
                    () -> "Fallback Answer"
            );
            assertEquals("Fallback Answer", result);
        }

        assertEquals(3, callCount.get());
        assertEquals(AiOrchestrationAdapter.CircuitState.OPEN, adapter.getCircuitState());
        assertFalse(adapter.isAvailable());

        // 4th call should NOT even invoke the failing action, it should fast-fail directly
        String fastFailResult = adapter.executeWithFallback(
                () -> {
                    callCount.incrementAndGet();
                    return "Should not execute";
                },
                () -> "Fast Fallback"
        );

        assertEquals("Fast Fallback", fastFailResult);
        assertEquals(3, callCount.get(), "Failing action should not be called when circuit is OPEN");
    }
}
