package com.rentora.service.ai;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Supplier;

@Component
public class AiOrchestrationAdapter {

    private static final Logger log = LoggerFactory.getLogger(AiOrchestrationAdapter.class);

    public enum CircuitState {
        CLOSED,     // Healthy, traffic allowed
        OPEN,       // Tripped, fast-failing to fallback
        HALF_OPEN   // Testing single probe request
    }

    private final AtomicReference<CircuitState> circuitState = new AtomicReference<>(CircuitState.CLOSED);
    private final AtomicInteger consecutiveFailures = new AtomicInteger(0);
    private final AtomicReference<Instant> lastStateChange = new AtomicReference<>(Instant.now());

    private final int failureThreshold;
    private final long resetTimeoutSeconds;

    public AiOrchestrationAdapter(
            @Value("${rentora.ai.resilience.failure-threshold:3}") int failureThreshold,
            @Value("${rentora.ai.resilience.reset-timeout-seconds:30}") long resetTimeoutSeconds) {
        this.failureThreshold = failureThreshold;
        this.resetTimeoutSeconds = resetTimeoutSeconds;
    }

    public CircuitState getCircuitState() {
        checkCircuitReset();
        return circuitState.get();
    }

    public boolean isAvailable() {
        return getCircuitState() != CircuitState.OPEN;
    }

    private void checkCircuitReset() {
        if (circuitState.get() == CircuitState.OPEN) {
            Instant openTime = lastStateChange.get();
            if (Instant.now().isAfter(openTime.plusSeconds(resetTimeoutSeconds))) {
                if (circuitState.compareAndSet(CircuitState.OPEN, CircuitState.HALF_OPEN)) {
                    log.info("AI Circuit breaker transitioning from OPEN to HALF_OPEN (probing connection).");
                    lastStateChange.set(Instant.now());
                }
            }
        }
    }

    public <T> T executeWithFallback(Supplier<T> aiAction, Supplier<T> fallbackAction) {
        if (!isAvailable()) {
            log.warn("AI Circuit breaker is OPEN. Fast-failing to resilient local fallback.");
            return fallbackAction.get();
        }

        try {
            T result = aiAction.get();
            recordSuccess();
            return result;
        } catch (Exception ex) {
            recordFailure(ex);
            return fallbackAction.get();
        }
    }

    private void recordSuccess() {
        consecutiveFailures.set(0);
        if (circuitState.get() == CircuitState.HALF_OPEN) {
            log.info("AI probe request succeeded. Resetting circuit breaker to CLOSED.");
            circuitState.set(CircuitState.CLOSED);
            lastStateChange.set(Instant.now());
        }
    }

    private void recordFailure(Throwable ex) {
        int failures = consecutiveFailures.incrementAndGet();
        log.warn("AI service call failed (failure {} of {}): {}", failures, failureThreshold, ex.getMessage());

        if (failures >= failureThreshold) {
            if (circuitState.compareAndSet(CircuitState.CLOSED, CircuitState.OPEN) ||
                circuitState.compareAndSet(CircuitState.HALF_OPEN, CircuitState.OPEN)) {
                log.error("AI service failure threshold exceeded. Tripping circuit breaker to OPEN state.");
                lastStateChange.set(Instant.now());
            }
        }
    }
}
