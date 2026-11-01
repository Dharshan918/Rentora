package com.rentora.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "product_availability")
public class ProductAvailability {

    @Id
    @Column(name = "availability_id", updatable = false, nullable = false)
    private UUID availabilityId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(nullable = false, length = 50)
    private String status = "BLOCKED";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public ProductAvailability() {
    }

    public ProductAvailability(UUID availabilityId, Product product, LocalDate startDate, LocalDate endDate, String status) {
        this.availabilityId = availabilityId != null ? availabilityId : UUID.randomUUID();
        this.product = product;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status != null ? status : "BLOCKED";
        this.createdAt = Instant.now();
    }

    @PrePersist
    public void prePersist() {
        if (this.availabilityId == null) {
            this.availabilityId = UUID.randomUUID();
        }
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
    }

    // Getters and Setters
    public UUID getAvailabilityId() {
        return availabilityId;
    }

    public void setAvailabilityId(UUID availabilityId) {
        this.availabilityId = availabilityId;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
