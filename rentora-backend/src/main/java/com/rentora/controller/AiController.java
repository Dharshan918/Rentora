package com.rentora.controller;

import com.rentora.domain.User;
import com.rentora.dto.*;
import com.rentora.service.AiListingService;
import com.rentora.service.AiRecommendationService;
import com.rentora.service.AiSearchService;
import com.rentora.service.PolicyRagService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    private final AiListingService aiListingService;
    private final AiSearchService aiSearchService;
    private final PolicyRagService policyRagService;
    private final AiRecommendationService aiRecommendationService;

    public AiController(
            AiListingService aiListingService,
            AiSearchService aiSearchService,
            PolicyRagService policyRagService,
            AiRecommendationService aiRecommendationService) {
        this.aiListingService = aiListingService;
        this.aiSearchService = aiSearchService;
        this.policyRagService = policyRagService;
        this.aiRecommendationService = aiRecommendationService;
    }

    @PostMapping("/listing-draft")
    public ResponseEntity<AiListingDraftResponse> generateListingDraft(
            @Valid @RequestBody AiListingDraftRequest request,
            @AuthenticationPrincipal User currentUser) {
        AiListingDraftResponse response = aiListingService.generateListingDraft(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/chat")
    public ResponseEntity<AiChatResponse> chat(
            @Valid @RequestBody AiChatRequest request) {
        AiChatResponse response = aiSearchService.processChatQuery(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/policy-help")
    public ResponseEntity<PolicyRagResponse> policyHelp(
            @Valid @RequestBody PolicyRagRequest request) {
        PolicyRagResponse response = policyRagService.answerPolicyQuestion(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/recommendations")
    public ResponseEntity<AiRecommendationResponse> getRecommendations(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city) {
        AiRecommendationResponse response = aiRecommendationService.getRecommendations(category, city);
        return ResponseEntity.ok(response);
    }
}
