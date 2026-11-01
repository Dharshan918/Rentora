package com.rentora.dto;

import java.math.BigDecimal;

public class AiListingDraftResponse {

    private String title;
    private String description;
    private String suggestedCategorySlug;
    private String suggestedCondition;
    private BigDecimal suggestedDailyPrice;
    private BigDecimal suggestedDeposit;
    private String suggestedRentalTerms;
    private Double aiConfidence;
    private String provider;

    public AiListingDraftResponse() {
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSuggestedCategorySlug() {
        return suggestedCategorySlug;
    }

    public void setSuggestedCategorySlug(String suggestedCategorySlug) {
        this.suggestedCategorySlug = suggestedCategorySlug;
    }

    public String getSuggestedCondition() {
        return suggestedCondition;
    }

    public void setSuggestedCondition(String suggestedCondition) {
        this.suggestedCondition = suggestedCondition;
    }

    public BigDecimal getSuggestedDailyPrice() {
        return suggestedDailyPrice;
    }

    public void setSuggestedDailyPrice(BigDecimal suggestedDailyPrice) {
        this.suggestedDailyPrice = suggestedDailyPrice;
    }

    public BigDecimal getSuggestedDeposit() {
        return suggestedDeposit;
    }

    public void setSuggestedDeposit(BigDecimal suggestedDeposit) {
        this.suggestedDeposit = suggestedDeposit;
    }

    public String getSuggestedRentalTerms() {
        return suggestedRentalTerms;
    }

    public void setSuggestedRentalTerms(String suggestedRentalTerms) {
        this.suggestedRentalTerms = suggestedRentalTerms;
    }

    public Double getAiConfidence() {
        return aiConfidence;
    }

    public void setAiConfidence(Double aiConfidence) {
        this.aiConfidence = aiConfidence;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }
}
