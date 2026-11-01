package com.rentora.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "product_images")
public class ProductImage {

    @Id
    @Column(name = "image_id", updatable = false, nullable = false)
    private UUID imageId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "object_key", nullable = false, length = 255)
    private String objectKey;

    @Column(name = "image_type", nullable = false, length = 50)
    private String imageType = "GALLERY";

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(length = 64)
    private String checksum;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public ProductImage() {
    }

    public ProductImage(UUID imageId, Product product, String objectKey, String imageType, int displayOrder, String checksum) {
        this.imageId = imageId != null ? imageId : UUID.randomUUID();
        this.product = product;
        this.objectKey = objectKey;
        this.imageType = imageType != null ? imageType : "GALLERY";
        this.displayOrder = displayOrder;
        this.checksum = checksum;
        this.createdAt = Instant.now();
    }

    @PrePersist
    public void prePersist() {
        if (this.imageId == null) {
            this.imageId = UUID.randomUUID();
        }
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
    }

    // Getters and Setters
    public UUID getImageId() {
        return imageId;
    }

    public void setImageId(UUID imageId) {
        this.imageId = imageId;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public String getObjectKey() {
        return objectKey;
    }

    public void setObjectKey(String objectKey) {
        this.objectKey = objectKey;
    }

    public String getImageType() {
        return imageType;
    }

    public void setImageType(String imageType) {
        this.imageType = imageType;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(int displayOrder) {
        this.displayOrder = displayOrder;
    }

    public String getChecksum() {
        return checksum;
    }

    public void setChecksum(String checksum) {
        this.checksum = checksum;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
