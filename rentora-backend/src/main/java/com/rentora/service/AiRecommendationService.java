package com.rentora.service;

import com.rentora.dto.AiRecommendationResponse;
import com.rentora.dto.PagedResult;
import com.rentora.dto.ProductSearchCriteria;
import com.rentora.dto.ProductSummaryDto;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AiRecommendationService {

    private final ProductService productService;

    public AiRecommendationService(ProductService productService) {
        this.productService = productService;
    }

    public AiRecommendationResponse getRecommendations(String category, String city) {
        ProductSearchCriteria criteria = new ProductSearchCriteria();
        criteria.setCategory(category);
        criteria.setCity(city);
        criteria.setPage(0);
        criteria.setSize(8);
        criteria.setSortBy("relevance");

        PagedResult<ProductSummaryDto> results = productService.searchProducts(criteria);
        List<ProductSummaryDto> items = results.getContent();

        if (items.isEmpty() && (category != null || city != null)) {
            // Fallback to top general items
            ProductSearchCriteria general = new ProductSearchCriteria();
            general.setSize(8);
            general.setSortBy("newest");
            items = productService.searchProducts(general).getContent();
        }

        String reason = "Personalized selections based on trending activity and verified availability";
        if (category != null) {
            reason = "Recommended for you in " + category;
        }

        return new AiRecommendationResponse(items, reason, "rentora-recommendation-engine");
    }
}
