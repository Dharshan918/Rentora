package com.rentora.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "product_suggestions")
public class ProductSuggestion {

    @Id
    @Column(name = "suggestion_id", updatable = false, nullable = false)
    private UUID suggestionId;

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "product_name", nullable = false, length = 255)
    private String productName;

    @Column(name = "category_hint", length = 100)
    private String categoryHint;

    @Column(length = 100)
    private String city;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(length = 50, nullable = false)
    private String status = "PENDING_REVIEW";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public ProductSuggestion() {}

    @PrePersist
    protected void onCreate() {
        if (this.suggestionId == null) {
            this.suggestionId = UUID.randomUUID();
        }
        this.createdAt = Instant.now();
    }

    public UUID getSuggestionId() { return suggestionId; }
    public void setSuggestionId(UUID suggestionId) { this.suggestionId = suggestionId; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getCategoryHint() { return categoryHint; }
    public void setCategoryHint(String categoryHint) { this.categoryHint = categoryHint; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Instant getCreatedAt() { return createdAt; }
}
