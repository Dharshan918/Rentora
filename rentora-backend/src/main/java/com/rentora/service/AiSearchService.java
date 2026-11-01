package com.rentora.service;

import com.rentora.dto.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;

@Service
public class AiSearchService {

    private final AiServiceClient aiServiceClient;
    private final ProductService productService;

    public AiSearchService(AiServiceClient aiServiceClient, ProductService productService) {
        this.aiServiceClient = aiServiceClient;
        this.productService = productService;
    }

    public AiChatResponse processChatQuery(AiChatRequest request) {
        // 1. Extract search intent via AI service (or resilient fallback)
        Map<String, Object> intent = aiServiceClient.extractSearchIntent(request);

        String keyword = (String) intent.get("keyword");
        String categorySlug = (String) intent.get("category_slug");
        Number maxPriceNum = (Number) intent.get("max_price");
        String city = (String) intent.get("city");
        String replyPrefix = (String) intent.getOrDefault("conversational_reply", "Here are available verified rentals for you:");
        String provider = (String) intent.getOrDefault("provider", "rentora-ai");

        // 2. Authoritative Database Search (TC-08: NEVER hallucinate inventory or prices)
        ProductSearchCriteria criteria = new ProductSearchCriteria();
        criteria.setQ(keyword != null && !keyword.isBlank() ? keyword : null);
        criteria.setCategory(categorySlug);
        if (maxPriceNum != null) {
            criteria.setMaxPrice(BigDecimal.valueOf(maxPriceNum.doubleValue()));
        }
        criteria.setCity(city);
        criteria.setPage(0);
        criteria.setSize(6);

        PagedResult<ProductSummaryDto> searchResult = productService.searchProducts(criteria);
        List<ProductSummaryDto> products = new ArrayList<>(searchResult.getContent());

        // 3. If exact filters yielded no results, fallback to broader keyword or category match
        if (products.isEmpty() && (criteria.getMaxPrice() != null || criteria.getCity() != null)) {
            ProductSearchCriteria broadCriteria = new ProductSearchCriteria();
            broadCriteria.setQ(criteria.getQ());
            broadCriteria.setCategory(criteria.getCategory());
            broadCriteria.setSize(6);
            PagedResult<ProductSummaryDto> broadResult = productService.searchProducts(broadCriteria);
            if (!broadResult.getContent().isEmpty()) {
                products = broadResult.getContent();
                replyPrefix = "I couldn't find items with those exact constraints, but here are similar available rentals:";
            }
        }

        if (products.isEmpty()) {
            // If still empty, return popular / active products
            ProductSearchCriteria activeOnly = new ProductSearchCriteria();
            activeOnly.setSize(4);
            PagedResult<ProductSummaryDto> general = productService.searchProducts(activeOnly);
            products = general.getContent();
            replyPrefix = "We couldn't find exact matches for \"" + request.getMessage() + "\", but here are popular rentals available today:";
        }

        Map<String, Object> extractedFilters = new HashMap<>();
        if (keyword != null && !keyword.isBlank()) extractedFilters.put("keyword", keyword);
        if (categorySlug != null) extractedFilters.put("category", categorySlug);
        if (maxPriceNum != null) extractedFilters.put("maxPrice", maxPriceNum);
        if (city != null) extractedFilters.put("city", city);

        return new AiChatResponse(replyPrefix, products, extractedFilters, provider);
    }
}
