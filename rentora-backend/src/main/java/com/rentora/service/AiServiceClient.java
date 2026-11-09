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
}
