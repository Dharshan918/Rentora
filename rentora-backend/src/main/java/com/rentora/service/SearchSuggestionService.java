package com.rentora.service;

import com.rentora.domain.Category;
import com.rentora.domain.Product;
import com.rentora.domain.ProductStatus;
import com.rentora.domain.ProductSuggestion;
import com.rentora.dto.*;
import com.rentora.repository.CategoryRepository;
import com.rentora.repository.ProductRepository;
import com.rentora.repository.ProductSuggestionRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class SearchSuggestionService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductSuggestionRepository suggestionRepository;
    private final ProductService productService;

    public SearchSuggestionService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ProductSuggestionRepository suggestionRepository,
            ProductService productService) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.suggestionRepository = suggestionRepository;
        this.productService = productService;
    }

    public SearchSuggestResponse getTypeaheadSuggestions(String query) {
        String q = query != null ? query.trim() : "";
        if (q.length() < 2) {
            return new SearchSuggestResponse(List.of(), List.of(), List.of());
        }

        // 1. Matched Categories
        List<CategoryDto> matchedCategories = categoryRepository.findAllByIsActiveTrueOrderByDisplayOrderAsc().stream()
                .filter(c -> c.getName().toLowerCase().contains(q.toLowerCase()) || c.getSlug().toLowerCase().contains(q.toLowerCase()))
                .limit(4)
                .map(this::mapCategory)
                .collect(Collectors.toList());

        // 2. Matched Products
        ProductSearchCriteria criteria = new ProductSearchCriteria();
        criteria.setQ(q);
        criteria.setSize(5);
        PagedResult<ProductSummaryDto> searchResult = productService.searchProducts(criteria);
        List<ProductSummaryDto> matchedProducts = searchResult.getContent();

        // 3. Keyword suggestions
        Set<String> keywords = new LinkedHashSet<>();
        for (CategoryDto cat : matchedCategories) {
            keywords.add(cat.getName());
        }
        for (ProductSummaryDto p : matchedProducts) {
            keywords.add(p.getTitle());
        }

        return new SearchSuggestResponse(
                new ArrayList<>(keywords),
                matchedCategories,
                matchedProducts
        );
    }

    public List<String> getPopularSearches() {
        return List.of(
                "DSLR Camera",
                "PlayStation 5",
                "Camping Tent",
                "Power Drill",
                "MacBook Pro",
                "Projector & Screen",
                "GoPro Action Cam",
                "Mountain Bike"
        );
    }

    public ProductSuggestion submitProductSuggestion(UUID userId, ProductSuggestionRequest request) {
        ProductSuggestion s = new ProductSuggestion();
        s.setUserId(userId);
        s.setProductName(request.getProductName());
        s.setCategoryHint(request.getCategoryHint());
        s.setCity(request.getCity());
        s.setNotes(request.getNotes());
        s.setStatus("PENDING_REVIEW");
        return suggestionRepository.save(s);
    }

    private CategoryDto mapCategory(Category c) {
        return new CategoryDto(
                c.getCategoryId(),
                c.getParent() != null ? c.getParent().getCategoryId() : null,
                c.getName(),
                c.getSlug(),
                c.getDescription(),
                c.getIcon(),
                c.getDisplayOrder()
        );
    }
}
