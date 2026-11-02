package com.rentora.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "product_delivery_options")
public class ProductDeliveryOption {

    @Id
    @Column(name = "delivery_option_id")
    private UUID deliveryOptionId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false, unique = true)
    private Product product;

    @Column(name = "delivery_available", nullable = false)
    private Boolean deliveryAvailable;

    @Column(name = "delivery_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal deliveryFee;

    @Column(name = "max_radius_km", nullable = false)
    private Integer maxRadiusKm;

    @Column(name = "same_day_cutoff_hour", nullable = false)
    private Integer sameDayCutoffHour;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public ProductDeliveryOption() {
        this.deliveryOptionId = UUID.randomUUID();
        this.deliveryAvailable = false;
        this.deliveryFee = BigDecimal.ZERO;
        this.maxRadiusKm = 15;
        this.sameDayCutoffHour = 14;
        this.createdAt = Instant.now();
    }

    public ProductDeliveryOption(Product product, Boolean deliveryAvailable, BigDecimal deliveryFee,
                                 Integer maxRadiusKm, Integer sameDayCutoffHour) {
        this();
        this.product = product;
        this.deliveryAvailable = deliveryAvailable != null ? deliveryAvailable : false;
        this.deliveryFee = deliveryFee != null ? deliveryFee : BigDecimal.ZERO;
        this.maxRadiusKm = maxRadiusKm != null ? maxRadiusKm : 15;
        this.sameDayCutoffHour = sameDayCutoffHour != null ? sameDayCutoffHour : 14;
    }

    public UUID getDeliveryOptionId() { return deliveryOptionId; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public Boolean getDeliveryAvailable() { return deliveryAvailable; }
    public void setDeliveryAvailable(Boolean deliveryAvailable) { this.deliveryAvailable = deliveryAvailable; }

    public BigDecimal getDeliveryFee() { return deliveryFee; }
    public void setDeliveryFee(BigDecimal deliveryFee) { this.deliveryFee = deliveryFee; }

    public Integer getMaxRadiusKm() { return maxRadiusKm; }
    public void setMaxRadiusKm(Integer maxRadiusKm) { this.maxRadiusKm = maxRadiusKm; }

    public Integer getSameDayCutoffHour() { return sameDayCutoffHour; }
    public void setSameDayCutoffHour(Integer sameDayCutoffHour) { this.sameDayCutoffHour = sameDayCutoffHour; }

    public Instant getCreatedAt() { return createdAt; }
}
