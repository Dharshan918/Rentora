package com.rentora.dto;

import java.util.List;

public class SearchSuggestResponse {
    private List<String> keywordSuggestions;
    private List<CategoryDto> matchedCategories;
    private List<ProductSummaryDto> matchedProducts;

    public SearchSuggestResponse() {}

    public SearchSuggestResponse(List<String> keywordSuggestions, List<CategoryDto> matchedCategories, List<ProductSummaryDto> matchedProducts) {
        this.keywordSuggestions = keywordSuggestions;
        this.matchedCategories = matchedCategories;
        this.matchedProducts = matchedProducts;
    }

    public List<String> getKeywordSuggestions() { return keywordSuggestions; }
    public void setKeywordSuggestions(List<String> keywordSuggestions) { this.keywordSuggestions = keywordSuggestions; }

    public List<CategoryDto> getMatchedCategories() { return matchedCategories; }
    public void setMatchedCategories(List<CategoryDto> matchedCategories) { this.matchedCategories = matchedCategories; }

    public List<ProductSummaryDto> getMatchedProducts() { return matchedProducts; }
    public void setMatchedProducts(List<ProductSummaryDto> matchedProducts) { this.matchedProducts = matchedProducts; }
}
