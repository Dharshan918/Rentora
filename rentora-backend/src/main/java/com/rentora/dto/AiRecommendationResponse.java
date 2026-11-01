package com.rentora.dto;

import java.util.List;

public class AiRecommendationResponse {

    private List<ProductSummaryDto> recommendations;
    private String recommendationReason;
    private String provider;

    public AiRecommendationResponse() {
    }

    public AiRecommendationResponse(List<ProductSummaryDto> recommendations, String recommendationReason, String provider) {
        this.recommendations = recommendations;
        this.recommendationReason = recommendationReason;
        this.provider = provider;
    }

    public List<ProductSummaryDto> getRecommendations() {
        return recommendations;
    }

    public void setRecommendations(List<ProductSummaryDto> recommendations) {
        this.recommendations = recommendations;
    }

    public String getRecommendationReason() {
        return recommendationReason;
    }

    public void setRecommendationReason(String recommendationReason) {
        this.recommendationReason = recommendationReason;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }
}
