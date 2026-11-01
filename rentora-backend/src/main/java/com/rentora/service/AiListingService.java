package com.rentora.service;

import com.rentora.domain.Category;
import com.rentora.dto.AiListingDraftRequest;
import com.rentora.dto.AiListingDraftResponse;
import com.rentora.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Optional;

@Service
public class AiListingService {

    private final AiServiceClient aiServiceClient;
    private final CategoryRepository categoryRepository;

    public AiListingService(AiServiceClient aiServiceClient, CategoryRepository categoryRepository) {
        this.aiServiceClient = aiServiceClient;
        this.categoryRepository = categoryRepository;
    }

    public AiListingDraftResponse generateListingDraft(AiListingDraftRequest request) {
        AiListingDraftResponse response = aiServiceClient.generateListingDraft(request);

        // Sanity check: verify suggested category slug exists in DB, fallback if needed
        if (response.getSuggestedCategorySlug() != null) {
            Optional<Category> cat = categoryRepository.findBySlugIgnoreCase(response.getSuggestedCategorySlug());
            if (cat.isEmpty()) {
                // Try fallback to electronics or first active category
                response.setSuggestedCategorySlug("electronics");
            }
        } else {
            response.setSuggestedCategorySlug("electronics");
        }

        // Sanity check on numbers
        if (response.getSuggestedDailyPrice() == null || response.getSuggestedDailyPrice().compareTo(BigDecimal.ZERO) < 0) {
            response.setSuggestedDailyPrice(new BigDecimal("500.00"));
        }
        if (response.getSuggestedDeposit() == null || response.getSuggestedDeposit().compareTo(BigDecimal.ZERO) < 0) {
            response.setSuggestedDeposit(new BigDecimal("1500.00"));
        }

        return response;
    }
}
