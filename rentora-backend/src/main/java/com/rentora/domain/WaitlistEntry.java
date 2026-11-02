package com.rentora.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "waitlist_entries")
public class WaitlistEntry {

    @Id
    @Column(name = "entry_id")
    private UUID entryId;

    @Column(name = "product_id")
    private UUID productId;

    @Column(name = "category_slug", length = 64)
    private String categorySlug;

    @Column(nullable = false, length = 64)
    private String city;

    @Column(name = "user_id")
    private UUID userId;

    private String email;

    @Column(length = 32)
    private String phone;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public WaitlistEntry() {
        this.entryId = UUID.randomUUID();
        this.createdAt = Instant.now();
    }

    public WaitlistEntry(UUID productId, String categorySlug, String city, UUID userId, String email, String phone) {
        this();
        this.productId = productId;
        this.categorySlug = categorySlug;
        this.city = city;
        this.userId = userId;
        this.email = email;
        this.phone = phone;
    }

    public UUID getEntryId() { return entryId; }
    public UUID getProductId() { return productId; }
    public void setProductId(UUID productId) { this.productId = productId; }

    public String getCategorySlug() { return categorySlug; }
    public void setCategorySlug(String categorySlug) { this.categorySlug = categorySlug; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Instant getCreatedAt() { return createdAt; }
}
