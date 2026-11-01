package com.rentora.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "cms_banners")
public class CmsBanner {

    @Id
    @Column(name = "banner_id", updatable = false, nullable = false)
    private UUID bannerId;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(nullable = false, length = 500)
    private String subtitle;

    @Column(name = "badge_text", length = 100)
    private String badgeText;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "bg_gradient", length = 100)
    private String bgGradient = "from-[#171A2F] to-[#2B2F52]";

    @Column(name = "cta_text", length = 100)
    private String ctaText = "Rent Now";

    @Column(name = "cta_link", length = 255)
    private String ctaLink = "/marketplace";

    @Column(name = "promo_code", length = 50)
    private String promoCode;

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public CmsBanner() {}

    @PrePersist
    protected void onCreate() {
        if (this.bannerId == null) {
            this.bannerId = UUID.randomUUID();
        }
        this.createdAt = Instant.now();
    }

    public UUID getBannerId() { return bannerId; }
    public void setBannerId(UUID bannerId) { this.bannerId = bannerId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getSubtitle() { return subtitle; }
    public void setSubtitle(String subtitle) { this.subtitle = subtitle; }

    public String getBadgeText() { return badgeText; }
    public void setBadgeText(String badgeText) { this.badgeText = badgeText; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getBgGradient() { return bgGradient; }
    public void setBgGradient(String bgGradient) { this.bgGradient = bgGradient; }

    public String getCtaText() { return ctaText; }
    public void setCtaText(String ctaText) { this.ctaText = ctaText; }

    public String getCtaLink() { return ctaLink; }
    public void setCtaLink(String ctaLink) { this.ctaLink = ctaLink; }

    public String getPromoCode() { return promoCode; }
    public void setPromoCode(String promoCode) { this.promoCode = promoCode; }

    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }

    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }

    public Instant getCreatedAt() { return createdAt; }
}
