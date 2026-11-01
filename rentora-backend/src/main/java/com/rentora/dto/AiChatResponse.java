package com.rentora.dto;

import java.util.List;
import java.util.Map;

public class AiChatResponse {

    private String reply;
    private List<ProductSummaryDto> products;
    private Map<String, Object> extractedFilters;
    private String provider;

    public AiChatResponse() {
    }

    public AiChatResponse(String reply, List<ProductSummaryDto> products, Map<String, Object> extractedFilters, String provider) {
        this.reply = reply;
        this.products = products;
        this.extractedFilters = extractedFilters;
        this.provider = provider;
    }

    public String getReply() {
        return reply;
    }

    public void setReply(String reply) {
        this.reply = reply;
    }

    public List<ProductSummaryDto> getProducts() {
        return products;
    }

    public void setProducts(List<ProductSummaryDto> products) {
        this.products = products;
    }

    public Map<String, Object> getExtractedFilters() {
        return extractedFilters;
    }

    public void setExtractedFilters(Map<String, Object> extractedFilters) {
        this.extractedFilters = extractedFilters;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }
}
