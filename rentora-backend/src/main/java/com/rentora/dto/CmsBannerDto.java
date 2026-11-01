package com.rentora.dto;

import java.util.UUID;

public class CmsBannerDto {
    private UUID bannerId;
    private String title;
    private String subtitle;
    private String badgeText;
    private String imageUrl;
    private String bgGradient;
    private String ctaText;
    private String ctaLink;
    private String promoCode;
    private int displayOrder;

    public CmsBannerDto() {}

    public CmsBannerDto(UUID bannerId, String title, String subtitle, String badgeText, String imageUrl, String bgGradient, String ctaText, String ctaLink, String promoCode, int displayOrder) {
        this.bannerId = bannerId;
        this.title = title;
        this.subtitle = subtitle;
        this.badgeText = badgeText;
        this.imageUrl = imageUrl;
        this.bgGradient = bgGradient;
        this.ctaText = ctaText;
        this.ctaLink = ctaLink;
        this.promoCode = promoCode;
        this.displayOrder = displayOrder;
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
}
