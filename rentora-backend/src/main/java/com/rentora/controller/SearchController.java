package com.rentora.controller;

import com.rentora.domain.ProductSuggestion;
import com.rentora.domain.User;
import com.rentora.dto.ProductSuggestionRequest;
import com.rentora.dto.SearchSuggestResponse;
import com.rentora.service.SearchSuggestionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/search")
public class SearchController {

    private final SearchSuggestionService searchSuggestionService;

    public SearchController(SearchSuggestionService searchSuggestionService) {
        this.searchSuggestionService = searchSuggestionService;
    }

    @GetMapping("/suggest")
    public ResponseEntity<SearchSuggestResponse> suggest(
            @RequestParam(required = false) String q) {
        SearchSuggestResponse res = searchSuggestionService.getTypeaheadSuggestions(q);
        return ResponseEntity.ok(res);
    }

    @GetMapping("/popular")
    public ResponseEntity<List<String>> getPopular() {
        return ResponseEntity.ok(searchSuggestionService.getPopularSearches());
    }

    @PostMapping("/suggestions")
    public ResponseEntity<ProductSuggestion> submitSuggestion(
            @Valid @RequestBody ProductSuggestionRequest request,
            @AuthenticationPrincipal User currentUser) {
        ProductSuggestion s = searchSuggestionService.submitProductSuggestion(
                currentUser != null ? currentUser.getUserId() : null,
                request
        );
        return ResponseEntity.ok(s);
    }
}
