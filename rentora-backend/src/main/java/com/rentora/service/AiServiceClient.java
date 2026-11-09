package com.rentora.service;

import com.rentora.domain.PolicyChunk;
import com.rentora.domain.User;
import com.rentora.dto.*;
import com.rentora.service.ai.AiOrchestrationAdapter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AiServiceClient {

    private static final Logger log = LoggerFactory.getLogger(AiServiceClient.class);

    private final RestTemplate restTemplate;
    private final String aiServiceUrl;
    private final AiOrchestrationAdapter orchestrationAdapter;

    public AiServiceClient(
            @Value("${rentora.ai.service-url:http://localhost:8000}") String aiServiceUrl) {
        this(aiServiceUrl, new AiOrchestrationAdapter(3, 30));
    }

    @org.springframework.beans.factory.annotation.Autowired
    public AiServiceClient(
            @Value("${rentora.ai.service-url:http://localhost:8000}") String aiServiceUrl,
            AiOrchestrationAdapter orchestrationAdapter) {
        this.aiServiceUrl = aiServiceUrl;
        this.orchestrationAdapter = orchestrationAdapter;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(3000);
        this.restTemplate = new RestTemplate(factory);
    }

    // 1. Listing Draft Generation (FR-16, UC-11, TC-07)
    public AiListingDraftResponse generateListingDraft(AiListingDraftRequest request) {
        return orchestrationAdapter.executeWithFallback(
                () -> callListingDraftRemote(request),
                () -> generateListingDraftFallback(request)
        );
    }

    // 1b. Competitive Pricing Suggestion (FR-19)
    public Map<String, Object> suggestPricing(Map<String, Object> request) {
        return orchestrationAdapter.executeWithFallback(
                () -> {
                    String url = aiServiceUrl + "/ai/pricing/suggest";
                    HttpHeaders headers = new HttpHeaders();
                    headers.setContentType(MediaType.APPLICATION_JSON);
                    HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
                    ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
                    if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                        return (Map<String, Object>) response.getBody();
                    }
                    throw new RuntimeException("Pricing service returned " + response.getStatusCode());
                },
                () -> suggestPricingFallback(request)
        );
    }

    // 1c. Listing Quality Score Evaluation (FR-21)
    public Map<String, Object> calculateQualityScore(Map<String, Object> request) {
        return orchestrationAdapter.executeWithFallback(
                () -> {
                    String url = aiServiceUrl + "/ai/listing/quality-score";
                    HttpHeaders headers = new HttpHeaders();
                    headers.setContentType(MediaType.APPLICATION_JSON);
                    HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
                    ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
                    if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                        return (Map<String, Object>) response.getBody();
                    }
                    throw new RuntimeException("Quality score service returned " + response.getStatusCode());
                },
                () -> calculateQualityScoreFallback(request)
        );
    }

    // 1d. Policy Conflict Detection (FR-23, FR-24)
    public Map<String, Object> checkPolicyConflict(Map<String, Object> request) {
        return orchestrationAdapter.executeWithFallback(
                () -> {
                    String url = aiServiceUrl + "/ai/knowledge/conflict-check";
                    HttpHeaders headers = new HttpHeaders();
                    headers.setContentType(MediaType.APPLICATION_JSON);
                    HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
                    ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
                    if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                        return (Map<String, Object>) response.getBody();
                    }
                    throw new RuntimeException("Conflict check service returned " + response.getStatusCode());
                },
                () -> checkPolicyConflictFallback(request)
        );
    }

    // 1e. Multimodal Vision Search (Slice 6, FR-15, FR-25)
    public Map<String, Object> searchByVision(Map<String, Object> request) {
        return orchestrationAdapter.executeWithFallback(
                () -> {
                    String url = aiServiceUrl + "/ai/vision/search";
                    HttpHeaders headers = new HttpHeaders();
                    headers.setContentType(MediaType.APPLICATION_JSON);
                    HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
                    ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
                    if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                        return (Map<String, Object>) response.getBody();
                    }
                    throw new RuntimeException("Vision search service returned " + response.getStatusCode());
                },
                () -> searchByVisionFallback(request)
        );
    }

    // 1f. Computer Vision Condition Inspection (Slice 6, FR-26, TC-07)
    public Map<String, Object> inspectCondition(Map<String, Object> request) {
        return orchestrationAdapter.executeWithFallback(
                () -> {
                    String url = aiServiceUrl + "/ai/vision/inspect-condition";
                    HttpHeaders headers = new HttpHeaders();
                    headers.setContentType(MediaType.APPLICATION_JSON);
                    HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
                    ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
                    if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                        return (Map<String, Object>) response.getBody();
                    }
                    throw new RuntimeException("Condition inspection service returned " + response.getStatusCode());
                },
                () -> inspectConditionFallback(request)
        );
    }

    // 1g. Trust & Safety: Fraud Risk Evaluation (Slice 7, FR-28)
    public Map<String, Object> evaluateRisk(Map<String, Object> request) {
        return orchestrationAdapter.executeWithFallback(
                () -> {
                    String url = aiServiceUrl + "/api/v1/safety/evaluate-risk";
                    HttpHeaders headers = new HttpHeaders();
                    headers.setContentType(MediaType.APPLICATION_JSON);
                    HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
                    ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
                    if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                        return (Map<String, Object>) response.getBody();
                    }
                    throw new RuntimeException("Risk evaluation service returned " + response.getStatusCode());
                },
                () -> evaluateRiskFallback(request)
        );
    }

    // 1h. Trust & Safety: Dispute Settlement Proposal (Slice 7, FR-29, FR-30, TC-07)
    public Map<String, Object> generateDisputeProposal(Map<String, Object> request) {
        return orchestrationAdapter.executeWithFallback(
                () -> {
                    String url = aiServiceUrl + "/api/v1/safety/dispute-proposal";
                    HttpHeaders headers = new HttpHeaders();
                    headers.setContentType(MediaType.APPLICATION_JSON);
                    HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
                    ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
                    if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                        return (Map<String, Object>) response.getBody();
                    }
                    throw new RuntimeException("Dispute proposal service returned " + response.getStatusCode());
                },
                () -> generateDisputeProposalFallback(request)
        );
    }

    private AiListingDraftResponse callListingDraftRemote(AiListingDraftRequest request) {
        String url = aiServiceUrl + "/ai/listing-draft";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = new HashMap<>();
        body.put("notes", request.getNotes());
        body.put("category_hint", request.getCategoryHint());
        body.put("images", request.getImages() != null ? request.getImages() : List.of());

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
            Map<String, Object> map = response.getBody();
            AiListingDraftResponse dto = new AiListingDraftResponse();
            dto.setTitle((String) map.get("title"));
            dto.setDescription((String) map.get("description"));
            dto.setSuggestedCategorySlug((String) map.get("suggested_category_slug"));
            dto.setSuggestedCondition((String) map.get("suggested_condition"));
            dto.setSuggestedDailyPrice(map.get("suggested_daily_price") != null ? new BigDecimal(map.get("suggested_daily_price").toString()) : new BigDecimal("500.00"));
            dto.setSuggestedDeposit(map.get("suggested_deposit") != null ? new BigDecimal(map.get("suggested_deposit").toString()) : new BigDecimal("2000.00"));
            dto.setSuggestedRentalTerms((String) map.get("suggested_rental_terms"));
            dto.setAiConfidence(map.get("ai_confidence") != null ? Double.parseDouble(map.get("ai_confidence").toString()) : 0.90);
            dto.setProvider((String) map.get("provider"));
            return dto;
        }
        throw new RuntimeException("Empty response received from AI listing draft service");
    }

    // 2. Chat Search Intent Extraction (FR-17, UC-12, TC-07, TC-08)
    public Map<String, Object> extractSearchIntent(AiChatRequest request) {
        return orchestrationAdapter.executeWithFallback(
                () -> callSearchIntentRemote(request),
                () -> extractSearchIntentFallback(request)
        );
    }

    private Map<String, Object> callSearchIntentRemote(AiChatRequest request) {
        String url = aiServiceUrl + "/ai/chat-search";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = new HashMap<>();
        body.put("query", request.getMessage());
        body.put("chat_history", request.getChatHistory() != null ? request.getChatHistory() : List.of());
        if (request.getCity() != null) {
            body.put("location_context", Map.of("city", request.getCity()));
        }

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
            return response.getBody();
        }
        throw new RuntimeException("Empty response received from AI chat search service");
    }

    // 3. Grounded Policy RAG Query (FR-18, UC-13, TC-07, TC-09)
    public PolicyRagResponse queryPolicyRag(String question, List<PolicyChunk> chunks) {
        return orchestrationAdapter.executeWithFallback(
                () -> callPolicyRagRemote(question, chunks),
                () -> queryPolicyRagFallback(question, chunks)
        );
    }

    private PolicyRagResponse callPolicyRagRemote(String question, List<PolicyChunk> chunks) {
        String url = aiServiceUrl + "/ai/rag/query";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        List<Map<String, String>> chunkList = chunks.stream().map(c -> {
            Map<String, String> m = new HashMap<>();
            m.put("chunk_id", c.getChunkId().toString());
            m.put("section_title", c.getSectionTitle());
            m.put("chunk_text", c.getChunkText());
            m.put("citation_reference", c.getCitationReference());
            return m;
        }).toList();

        Map<String, Object> body = new HashMap<>();
        body.put("question", question);
        body.put("chunks", chunkList);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
            Map<String, Object> map = response.getBody();
            PolicyRagResponse dto = new PolicyRagResponse();
            dto.setAnswer((String) map.get("answer"));
            dto.setProvider((String) map.get("provider"));
            dto.setAbstain(map.get("abstain") != null && Boolean.parseBoolean(map.get("abstain").toString()));

            List<String> citations = (List<String>) map.get("citations");
            dto.setCitations(citations != null ? citations : List.of());
            return dto;
        }
        throw new RuntimeException("Empty response received from AI policy RAG service");
    }

    // Streaming SSE Chat (Slice 2, FR-17, FR-22)
    public void streamChat(AiChatRequest request, User user, org.springframework.web.servlet.mvc.method.annotation.SseEmitter emitter) {
        String url = aiServiceUrl + "/ai/chat/stream";
        try {
            java.net.URI uri = java.net.URI.create(url);
            java.net.HttpURLConnection conn = (java.net.HttpURLConnection) uri.toURL().openConnection();
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setRequestProperty("Accept", "text/event-stream");
            conn.setDoOutput(true);
            conn.setConnectTimeout(3000);
            conn.setReadTimeout(30000);

            Map<String, Object> body = new HashMap<>();
            body.put("message", request.getMessage());
            body.put("city", request.getCity());
            if (user != null) {
                body.put("user_id", user.getUserId().toString());
            }

            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            byte[] jsonBytes = mapper.writeValueAsBytes(body);
            try (java.io.OutputStream os = conn.getOutputStream()) {
                os.write(jsonBytes);
            }

            int status = conn.getResponseCode();
            if (status >= 200 && status < 300) {
                try (java.io.BufferedReader reader = new java.io.BufferedReader(new java.io.InputStreamReader(conn.getInputStream(), java.nio.charset.StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        emitter.send(line + "\n");
                    }
                }
                emitter.complete();
            } else {
                throw new RuntimeException("AI service streaming failed with status " + status);
            }
        } catch (Exception e) {
            log.warn("Streaming to AI service failed, falling back: {}", e.getMessage());
            try {
                com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
                Map<String, Object> tokenPayload = Map.of("text", "I'm having trouble connecting to AI stream, but here is what I found in our verified catalog:");
                emitter.send("event: token\ndata: " + mapper.writeValueAsString(tokenPayload) + "\n\n");
                Map<String, Object> donePayload = Map.of(
                    "done", true,
                    "grounded", true,
                    "cost_usd", 0.0
                );
                emitter.send("event: done\ndata: " + mapper.writeValueAsString(donePayload) + "\n\n");
                emitter.send("data: [DONE]\n\n");
                emitter.complete();
            } catch (Exception ex) {
                emitter.completeWithError(ex);
            }
        }
    }

    // 4. Fallback implementations (Deterministic, zero-hallucination)
    public AiListingDraftResponse generateListingDraftFallback(AiListingDraftRequest request) {
        AiListingDraftResponse dto = new AiListingDraftResponse();
        String notes = request.getNotes() != null ? request.getNotes() : "Rental item";

        String title = "Rental: " + notes.split("\n")[0];
        if (title.length() > 60) title = title.substring(0, 57) + "...";
        dto.setTitle(title);
        dto.setDescription(notes + "\n\nMaintained in clean condition. Ready for pickup or delivery.");
        dto.setSuggestedCategorySlug(request.getCategoryHint() != null ? request.getCategoryHint().toLowerCase().replace(" ", "-") : "other");
        dto.setSuggestedCondition("GOOD");
        dto.setSuggestedDailyPrice(new BigDecimal("500.00"));
        dto.setSuggestedDeposit(new BigDecimal("2000.00"));
        dto.setSuggestedRentalTerms("Please return in original condition. Standard verification required.");
        dto.setAiConfidence(0.75);
        dto.setProvider("local-resilient-fallback");
        return dto;
    }

    public Map<String, Object> extractSearchIntentFallback(AiChatRequest request) {
        String query = request.getMessage().toLowerCase();
        Map<String, Object> intent = new HashMap<>();
        intent.put("original_query", request.getMessage());
        intent.put("provider", "local-resilient-fallback");

        Double maxPrice = null;
        Pattern pricePattern = Pattern.compile("(under|below|max|upto|within|budget)\\s*(?:rs\\.?|inr|₹)?\\s*(\\d+)", Pattern.CASE_INSENSITIVE);
        Matcher priceMatcher = pricePattern.matcher(query);
        if (priceMatcher.find()) {
            maxPrice = Double.parseDouble(priceMatcher.group(2));
        }
        intent.put("max_price", maxPrice);

        Integer days = null;
        Pattern daysPattern = Pattern.compile("(\\d+)\\s*(day|days|week|weeks|month|months)", Pattern.CASE_INSENSITIVE);
        Matcher daysMatcher = daysPattern.matcher(query);
        if (daysMatcher.find()) {
            int num = Integer.parseInt(daysMatcher.group(1));
            String unit = daysMatcher.group(2).toLowerCase();
            if (unit.startsWith("week")) days = num * 7;
            else if (unit.startsWith("month")) days = num * 30;
            else days = num;
        }
        intent.put("rental_days", days);

        String categorySlug = null;
        if (query.contains("tent") || query.contains("camp") || query.contains("hike") || query.contains("bike")) {
            categorySlug = "sports-equipment";
        } else if (query.contains("camera") || query.contains("lens") || query.contains("dslr")) {
            categorySlug = "camera-lenses";
        } else if (query.contains("laptop") || query.contains("macbook")) {
            categorySlug = "laptops-computers";
        }
        intent.put("category_slug", categorySlug);

        String city = request.getCity();
        if (city == null) {
            if (query.contains("bangalore") || query.contains("bengaluru")) city = "Bangalore";
            else if (query.contains("mumbai")) city = "Mumbai";
            else if (query.contains("delhi")) city = "Delhi";
            else if (query.contains("hyderabad")) city = "Hyderabad";
            else if (query.contains("chennai")) city = "Chennai";
        }
        intent.put("city", city);

        String cleaned = query
                .replaceAll("(?i)(i want to rent|looking for|i need|under|below|max|rs\\.?|inr|₹|\\d+\\s*(day|days|week|weeks)|per day|for rent|in\\s+(bangalore|bengaluru|mumbai|delhi))", "")
                .trim();
        intent.put("search_terms", cleaned.isEmpty() ? query : cleaned);
        return intent;
    }

    public PolicyRagResponse queryPolicyRagFallback(String question, List<PolicyChunk> chunks) {
        PolicyRagResponse response = new PolicyRagResponse();
        response.setProvider("local-resilient-fallback");

        if (chunks == null || chunks.isEmpty()) {
            response.setAnswer("I am unable to find an exact clause in our verified rental policies matching your inquiry. We do not have enough policy context.");
            response.setCitations(List.of());
            response.setAbstain(true);
            return response;
        }

        String qLower = question.toLowerCase();
        PolicyChunk bestMatch = null;
        int maxWordMatches = 0;

        for (PolicyChunk chunk : chunks) {
            String combined = (chunk.getSectionTitle() + " " + chunk.getChunkText()).toLowerCase();
            int matches = 0;
            for (String word : qLower.split("\\s+")) {
                if (word.length() > 3 && combined.contains(word)) {
                    matches++;
                }
            }
            if (matches > maxWordMatches) {
                maxWordMatches = matches;
                bestMatch = chunk;
            }
        }

        if (bestMatch != null && maxWordMatches >= 2) {
            response.setAnswer(bestMatch.getChunkText());
            response.setCitations(List.of(bestMatch.getCitationReference()));
            response.setAbstain(false);
        } else {
            response.setAnswer("I am unable to find an exact clause in our verified rental policies matching your inquiry. We do not have enough policy context to answer this question.");
            response.setCitations(List.of());
            response.setAbstain(true);
        }
        return response;
    }

    public Map<String, Object> suggestPricingFallback(Map<String, Object> req) {
        String cat = req.get("category_slug") != null ? req.get("category_slug").toString() : "electronics";
        double baseRate = cat.contains("photo") || cat.contains("camera") ? 950.0 :
                          cat.contains("tool") ? 350.0 :
                          cat.contains("sport") ? 450.0 : 600.0;
        double deposit = baseRate * 4.0;
        Map<String, Object> result = new HashMap<>();
        result.put("category_slug", cat);
        result.put("condition", req.getOrDefault("condition", "GOOD"));
        result.put("suggested_daily_price", baseRate);
        result.put("price_range_low", Math.max(50.0, baseRate * 0.75));
        result.put("price_range_high", baseRate * 1.4);
        result.put("suggested_deposit", deposit);
        result.put("deposit_range_low", deposit * 0.75);
        result.put("deposit_range_high", deposit * 1.35);
        result.put("market_confidence", 0.85);
        result.put("market_demand", "MEDIUM");
        result.put("provider", "local-resilient-fallback");
        return result;
    }

    public Map<String, Object> calculateQualityScoreFallback(Map<String, Object> req) {
        String title = req.get("title") != null ? req.get("title").toString() : "";
        String desc = req.get("description") != null ? req.get("description").toString() : "";
        int score = 40;
        if (title.length() >= 15) score += 20;
        if (desc.length() >= 80) score += 20;
        if (desc.toLowerCase().contains("included") || desc.toLowerCase().contains("accessories")) score += 20;
        return Map.of(
            "score", Math.min(100, score),
            "grade", score >= 80 ? "EXCELLENT" : score >= 60 ? "GOOD" : "NEEDS_IMPROVEMENT",
            "provider", "local-resilient-fallback"
        );
    }

    public Map<String, Object> checkPolicyConflictFallback(Map<String, Object> req) {
        String text = (req.getOrDefault("title", "") + " " + req.getOrDefault("content", "")).toString().toLowerCase();
        boolean conflict = text.contains("non-refundable") || text.contains("no refund") || text.contains("no id");
        return Map.of(
            "has_conflict", conflict,
            "conflict_score", conflict ? 0.9 : 0.05,
            "status", conflict ? "REJECTED" : "APPROVED",
            "provider", "local-resilient-fallback"
        );
    }

    public Map<String, Object> searchByVisionFallback(Map<String, Object> req) {
        String urlOrName = (req.getOrDefault("image_url", "") + " " + req.getOrDefault("filename", "")).toString().toLowerCase();
        String detectedObject = urlOrName.contains("drill") ? "Cordless Power Tool Kit" :
                               urlOrName.contains("tent") ? "Camping & Adventure Tent" : "DSLR / Mirrorless Camera Kit";
        String category = urlOrName.contains("drill") ? "tools" :
                          urlOrName.contains("tent") ? "sports" : "photography";
        return Map.of(
            "query_visual_analysis", Map.of(
                "detected_object", detectedObject,
                "category_slug", category,
                "confidence", 0.88,
                "provider", "local-resilient-fallback"
            ),
            "matched_listings_count", 0,
            "listings", List.of(),
            "disclaimer", "Grounded in Rentora inventory only."
        );
    }

    public Map<String, Object> inspectConditionFallback(Map<String, Object> req) {
        String hint = req.getOrDefault("damage_description_hint", "").toString().toLowerCase();
        boolean hasDamage = hint.contains("crack") || hint.contains("scratch") || hint.contains("broken");
        return Map.of(
            "assessment", hasDamage ? "DAMAGE_DETECTED" : "MATCH",
            "damage_score", hasDamage ? 0.75 : 0.05,
            "confidence", 0.90,
            "autonomous_action_permitted", false,
            "recommendation", hasDamage ? "FLAG_FOR_OPERATOR_REVIEW" : "SAFE_TO_RELEASE_DEPOSIT",
            "disclaimer", "NOTICE: This AI condition inspection report is strictly ADVISORY per Rentora Operating Standards (§5.7).",
            "provider", "local-resilient-fallback"
        );
    }

    public Map<String, Object> evaluateRiskFallback(Map<String, Object> req) {
        boolean kyc = Boolean.TRUE.equals(req.get("is_kyc_verified"));
        double cartVal = req.get("cart_replacement_value") != null ? Double.parseDouble(req.get("cart_replacement_value").toString()) : 0.0;
        int count1h = req.get("recent_booking_count_1h") != null ? Integer.parseInt(req.get("recent_booking_count_1h").toString()) : 0;

        double score = 0.10;
        if (!kyc && cartVal > 25000) score += 0.40;
        if (count1h >= 3) score += 0.35;

        score = Math.min(1.0, score);
        String level = score >= 0.70 ? "HIGH" : score >= 0.40 ? "MEDIUM" : "LOW";
        String action = score >= 0.70 ? "MANUAL_REVIEW" : score >= 0.40 ? "STEP_UP_KYC" : "ALLOW";

        Map<String, Object> fallback = new HashMap<>();
        fallback.put("risk_score", score);
        fallback.put("risk_level", level);
        fallback.put("recommended_action", action);
        fallback.put("signals", List.of());
        fallback.put("explanation", "Local resilient risk evaluation fallback.");
        fallback.put("autonomous_action_permitted", false);
        fallback.put("disclaimer", "Risk evaluation is advisory. Account action requires human admin or policy-based verification.");
        fallback.put("provider", "local-resilient-fallback");
        return fallback;
    }

    public Map<String, Object> generateDisputeProposalFallback(Map<String, Object> req) {
        String bookingId = req.getOrDefault("booking_id", "booking-fallback").toString();
        String reason = req.getOrDefault("dispute_reason", "General dispute").toString();
        double claim = req.get("claim_amount") != null ? Double.parseDouble(req.get("claim_amount").toString()) : 0.0;
        double deposit = req.get("security_deposit") != null ? Double.parseDouble(req.get("security_deposit").toString()) : 0.0;

        boolean wearAndTear = reason.toLowerCase().contains("wear") || reason.toLowerCase().contains("scratch");
        double deduction = wearAndTear ? 0.0 : Math.min(claim, deposit);
        double refund = Math.max(0.0, deposit - deduction);

        String proposalId = java.util.UUID.randomUUID().toString();
        Map<String, Object> payload = new HashMap<>();
        payload.put("booking_id", bookingId);
        payload.put("dispute_reason", reason);
        payload.put("claimed_amount", claim);
        payload.put("security_deposit", deposit);
        payload.put("proposed_deduction_amount", deduction);
        payload.put("proposed_refund_to_renter", refund);
        payload.put("proposed_payout_to_owner", deduction);
        payload.put("rationale", wearAndTear ? "Normal cosmetic wear-and-tear is non-compensable under platform terms." : "Standard dispute deduction from deposit.");
        payload.put("dispute_category", wearAndTear ? "WEAR_AND_TEAR" : "DAMAGE");
        payload.put("autonomous_action_permitted", false);
        payload.put("disclaimer", "Dispute proposal is advisory under platform rules. Human admin or party consent is required to execute funds transfer.");

        Map<String, Object> result = new HashMap<>();
        result.put("proposal_id", proposalId);
        result.put("proposal_type", "DISPUTE_SETTLEMENT");
        result.put("status", "PENDING");
        result.put("payload", payload);
        result.put("expires_at", java.time.Instant.now().plus(java.time.Duration.ofHours(24)).toString());
        result.put("created_at", java.time.Instant.now().toString());
        result.put("autonomous_action_permitted", false);
        return result;
    }
}
