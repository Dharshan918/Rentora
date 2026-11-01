package com.rentora.service;

import com.rentora.domain.PolicyChunk;
import com.rentora.dto.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.Duration;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AiServiceClient {

    private static final Logger log = LoggerFactory.getLogger(AiServiceClient.class);

    private final RestTemplate restTemplate;
    private final String aiServiceUrl;

    public AiServiceClient(
            @Value("${rentora.ai.service-url:http://localhost:8000}") String aiServiceUrl) {
        this.aiServiceUrl = aiServiceUrl;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(3000);
        this.restTemplate = new RestTemplate(factory);
    }

    // 1. Listing Draft Generation (FR-16, UC-11, TC-07)
    public AiListingDraftResponse generateListingDraft(AiListingDraftRequest request) {
        try {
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
        } catch (Exception e) {
            log.warn("AI service call failed for listing draft: {}. Using resilient local fallback (TC-07).", e.getMessage());
        }
        return generateListingDraftFallback(request);
    }

    // 2. Chat Search Intent Extraction (FR-17, UC-12, TC-07, TC-08)
    public Map<String, Object> extractSearchIntent(AiChatRequest request) {
        try {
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
        } catch (Exception e) {
            log.warn("AI service call failed for chat search: {}. Using resilient local fallback (TC-07).", e.getMessage());
        }
        return extractSearchIntentFallback(request);
    }

    // 3. Grounded Policy RAG Query (FR-18, UC-13, TC-07, TC-09)
    public PolicyRagResponse queryPolicyRag(String question, List<PolicyChunk> chunks) {
        try {
            String url = aiServiceUrl + "/ai/rag/query";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            List<Map<String, Object>> chunkList = new ArrayList<>();
            for (PolicyChunk c : chunks) {
                chunkList.add(Map.of(
                        "chunk_id", c.getChunkId().toString(),
                        "section_title", c.getSectionTitle(),
                        "chunk_text", c.getChunkText(),
                        "citation_reference", c.getCitationReference()
                ));
            }

            Map<String, Object> body = new HashMap<>();
            body.put("question", question);
            body.put("context_chunks", chunkList);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> map = response.getBody();
                String answer = (String) map.get("answer");
                List<String> citations = (List<String>) map.get("citations");
                boolean abstain = Boolean.TRUE.equals(map.get("abstain"));
                String provider = (String) map.get("provider");
                return new PolicyRagResponse(answer, citations != null ? citations : List.of(), abstain, provider);
            }
        } catch (Exception e) {
            log.warn("AI service call failed for policy RAG: {}. Using resilient local fallback (TC-07).", e.getMessage());
        }
        return queryPolicyRagFallback(question, chunks);
    }

    // Fallbacks (TC-07 Resilience)
    public AiListingDraftResponse generateListingDraftFallback(AiListingDraftRequest request) {
        String notes = request.getNotes() != null ? request.getNotes().trim() : "";
        String lower = notes.toLowerCase();

        String category = "electronics";
        if (lower.contains("camera") || lower.contains("lens") || lower.contains("dslr") || lower.contains("sony")) {
            category = "photography";
        } else if (lower.contains("tent") || lower.contains("camp") || lower.contains("trek") || lower.contains("cycle")) {
            category = "sports-equipment";
        } else if (lower.contains("drill") || lower.contains("saw") || lower.contains("tool")) {
            category = "tools";
        } else if (request.getCategoryHint() != null && !request.getCategoryHint().isBlank()) {
            category = request.getCategoryHint();
        }

        String condition = "GOOD";
        if (lower.contains("new") || lower.contains("sealed")) condition = "NEW";
        else if (lower.contains("like new") || lower.contains("pristine")) condition = "LIKE_NEW";
        else if (lower.contains("fair") || lower.contains("scratches")) condition = "FAIR";

        BigDecimal price = category.equals("photography") ? new BigDecimal("950.00") : new BigDecimal("500.00");
        BigDecimal deposit = category.equals("photography") ? new BigDecimal("5000.00") : new BigDecimal("2000.00");

        String title = notes.length() > 60 ? notes.substring(0, 57) + "..." : notes;
        if (title.isBlank()) title = "High Quality Rental Item";

        String description = notes + "\n\nMaintained in clean and functional condition. Verified for peer-to-peer rental.";
        String terms = "Please return in clean condition. No sub-leasing or intentional damage.";

        AiListingDraftResponse dto = new AiListingDraftResponse();
        dto.setTitle(title);
        dto.setDescription(description);
        dto.setSuggestedCategorySlug(category);
        dto.setSuggestedCondition(condition);
        dto.setSuggestedDailyPrice(price);
        dto.setSuggestedDeposit(deposit);
        dto.setSuggestedRentalTerms(terms);
        dto.setAiConfidence(0.75);
        dto.setProvider("backend-resilience-fallback");
        return dto;
    }

    public Map<String, Object> extractSearchIntentFallback(AiChatRequest request) {
        String text = request.getMessage() != null ? request.getMessage().trim() : "";
        String lower = text.toLowerCase();

        Double maxPrice = null;
        Matcher m = Pattern.compile("(?:under|below|max|within|less than|₹|\\$)\\s*(\\d+)").matcher(lower);
        if (m.find()) {
            try {
                maxPrice = Double.parseDouble(m.group(1));
            } catch (Exception ignored) {}
        }

        String category = null;
        if (lower.contains("camera") || lower.contains("lens") || lower.contains("dslr")) category = "photography";
        else if (lower.contains("tent") || lower.contains("camp") || lower.contains("trek")) category = "sports-equipment";
        else if (lower.contains("tool") || lower.contains("drill")) category = "tools";

        String city = request.getCity();
        if (lower.contains("bangalore") || lower.contains("bengaluru") || lower.contains("indiranagar") || lower.contains("koramangala")) {
            city = "Bangalore";
        }

        // Clean query words
        String keyword = text.replaceAll("(?i)\\b(i|need|a|an|the|find|me|looking|for|in|at|under|below|rent|rental|this|weekend|please|show)\\b", "").trim();

        Map<String, Object> res = new HashMap<>();
        res.put("keyword", keyword);
        res.put("category_slug", category);
        res.put("max_price", maxPrice);
        res.put("city", city);
        res.put("conversational_reply", "Here are available verified rentals matching your criteria:");
        res.put("provider", "backend-resilience-fallback");
        return res;
    }

    public PolicyRagResponse queryPolicyRagFallback(String question, List<PolicyChunk> chunks) {
        String lower = question != null ? question.toLowerCase() : "";

        // Out-of-scope check (TC-09)
        List<String> unrelated = List.of("stock", "weather", "poem", "recipe", "song", "president", "crypto", "joke");
        for (String u : unrelated) {
            if (lower.contains(u)) {
                return new PolicyRagResponse(
                        "I am sorry, but I do not have enough verified Rentora policy information to answer that question.",
                        List.of(),
                        true,
                        "backend-resilience-fallback"
                );
            }
        }

        // Match chunks
        for (PolicyChunk c : chunks) {
            String chunkText = c.getChunkText().toLowerCase();
            String section = c.getSectionTitle().toLowerCase();
            if ((lower.contains("deposit") && chunkText.contains("deposit")) ||
                (lower.contains("damage") && chunkText.contains("damage")) ||
                (lower.contains("cancel") && chunkText.contains("cancel")) ||
                (lower.contains("wear") && chunkText.contains("wear")) ||
                (lower.contains("refund") && chunkText.contains("refund")) ||
                (lower.contains("late") && chunkText.contains("late"))) {

                return new PolicyRagResponse(
                        "According to Rentora policy: " + c.getChunkText(),
                        List.of(c.getCitationReference()),
                        false,
                        "backend-resilience-fallback"
                );
            }
        }

        return new PolicyRagResponse(
                "I am unable to find specific Rentora policy documentation regarding this inquiry. Please check our Terms of Service.",
                List.of(),
                true,
                "backend-resilience-fallback"
        );
    }
}
