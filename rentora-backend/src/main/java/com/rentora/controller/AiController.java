package com.rentora.controller;

import com.rentora.domain.User;
import com.rentora.dto.*;
import com.rentora.service.AiListingService;
import com.rentora.service.AiRecommendationService;
import com.rentora.service.AiSearchService;
import com.rentora.service.AiServiceClient;
import com.rentora.service.PolicyRagService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    private final AiListingService aiListingService;
    private final AiSearchService aiSearchService;
    private final PolicyRagService policyRagService;
    private final AiRecommendationService aiRecommendationService;
    private final AiServiceClient aiServiceClient;
    private final JdbcTemplate jdbcTemplate;

    public AiController(
            AiListingService aiListingService,
            AiSearchService aiSearchService,
            PolicyRagService policyRagService,
            AiRecommendationService aiRecommendationService,
            AiServiceClient aiServiceClient,
            JdbcTemplate jdbcTemplate) {
        this.aiListingService = aiListingService;
        this.aiSearchService = aiSearchService;
        this.policyRagService = policyRagService;
        this.aiRecommendationService = aiRecommendationService;
        this.aiServiceClient = aiServiceClient;
        this.jdbcTemplate = jdbcTemplate;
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

    @PostMapping(value = "/chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamChat(
            @RequestBody AiChatRequest request,
            @AuthenticationPrincipal User currentUser) {
        SseEmitter emitter = new SseEmitter(60_000L);
        CompletableFuture.runAsync(() -> {
            try {
                aiServiceClient.streamChat(request, currentUser, emitter);
            } catch (Exception e) {
                emitter.completeWithError(e);
            }
        });
        return emitter;
    }

    @PostMapping("/feedback")
    public ResponseEntity<Map<String, Object>> submitFeedback(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User currentUser) {
        String messageId = (String) body.get("messageId");
        Number ratingNum = (Number) body.get("rating");
        int rating = ratingNum != null ? ratingNum.intValue() : 1;
        String comments = (String) body.get("comments");

        UUID feedbackId = UUID.randomUUID();
        UUID userId = currentUser != null ? currentUser.getUserId() : null;
        UUID parsedMsgId = null;
        if (messageId != null && !messageId.isBlank()) {
            try {
                UUID candidateId = UUID.fromString(messageId);
                Integer count = jdbcTemplate.queryForObject(
                    "SELECT count(*) FROM ai_messages WHERE id = ?",
                    Integer.class,
                    candidateId
                );
                if (count != null && count > 0) {
                    parsedMsgId = candidateId;
                }
            } catch (Exception ignored) {}
        }

        jdbcTemplate.update(
            "INSERT INTO ai_feedback (id, message_id, user_id, rating, comments, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            feedbackId, parsedMsgId, userId, rating, comments, Instant.now()
        );

        return ResponseEntity.ok(Map.of("feedbackId", feedbackId.toString(), "status", "recorded"));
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

    // 4b. Competitive Pricing Suggestion (Slice 5, FR-19)
    @PostMapping("/pricing/suggest")
    public ResponseEntity<Map<String, Object>> suggestPricing(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(aiServiceClient.suggestPricing(body));
    }

    // 4c. Listing Quality Evaluation (Slice 5, FR-21)
    @PostMapping("/listing/quality-score")
    public ResponseEntity<Map<String, Object>> calculateQualityScore(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(aiServiceClient.calculateQualityScore(body));
    }

    // 4d. Knowledge Studio Policy Conflict Detection (Slice 5, FR-23, FR-24)
    @PostMapping("/admin/policy/conflict-check")
    public ResponseEntity<Map<String, Object>> checkPolicyConflict(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(aiServiceClient.checkPolicyConflict(body));
    }

    // 4e. Multimodal Vision Search (Slice 6, FR-15, FR-25)
    @PostMapping("/vision/search")
    public ResponseEntity<Map<String, Object>> searchByVision(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(aiServiceClient.searchByVision(body));
    }

    // 4f. Computer Vision Handover Condition Inspection (Slice 6, FR-26, TC-07)
    @PostMapping("/vision/inspect-condition")
    public ResponseEntity<Map<String, Object>> inspectCondition(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(aiServiceClient.inspectCondition(body));
    }

    // 5. Proposals Management (Slice 4, Human-in-the-Loop)
    @PostMapping("/proposals")
    public ResponseEntity<Map<String, Object>> saveProposal(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User currentUser) {
        String idStr = (String) body.get("id");
        UUID proposalId = idStr != null ? UUID.fromString(idStr) : UUID.randomUUID();
        String proposalType = (String) body.getOrDefault("proposal_type", "BOOKING");
        String status = (String) body.getOrDefault("status", "PENDING");
        Object payloadObj = body.get("payload");
        String payloadJson = payloadObj instanceof String ? (String) payloadObj : "";
        if (payloadObj instanceof Map) {
            try {
                payloadJson = new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(payloadObj);
            } catch (Exception ignored) {}
        }

        UUID userId = currentUser != null ? currentUser.getUserId() : null;
        if (body.get("user_id") != null) {
            try {
                userId = UUID.fromString(body.get("user_id").toString());
            } catch (Exception ignored) {}
        }
        if (userId == null) {
            try {
                List<UUID> uids = jdbcTemplate.queryForList("SELECT user_id FROM users LIMIT 1", UUID.class);
                if (!uids.isEmpty()) {
                    userId = uids.get(0);
                }
            } catch (Exception ignored) {}
        }

        String expiresAtStr = (String) body.get("expires_at");
        Instant expiresAt = expiresAtStr != null ? Instant.parse(expiresAtStr) : Instant.now().plusSeconds(900);

        Integer count = jdbcTemplate.queryForObject("SELECT count(*) FROM ai_proposals WHERE id = ?", Integer.class, proposalId);
        if (count != null && count > 0) {
            jdbcTemplate.update(
                "UPDATE ai_proposals SET status = ?, payload = ?, updated_at = ? WHERE id = ?",
                status, payloadJson, Instant.now(), proposalId
            );
        } else {
            jdbcTemplate.update(
                "INSERT INTO ai_proposals (id, user_id, proposal_type, status, payload, expires_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                proposalId, userId, proposalType, status, payloadJson, expiresAt, Instant.now(), Instant.now()
            );
        }

        return ResponseEntity.ok(Map.of("id", proposalId.toString(), "status", status));
    }

    @GetMapping("/proposals/{id}")
    public ResponseEntity<Map<String, Object>> getProposal(@PathVariable UUID id) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
            "SELECT id, user_id, proposal_type, status, payload, expires_at, created_at FROM ai_proposals WHERE id = ?",
            id
        );
        if (rows.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(rows.get(0));
    }

    @PostMapping("/proposals/{id}/confirm")
    public ResponseEntity<Map<String, Object>> confirmProposal(
            @PathVariable UUID id,
            @AuthenticationPrincipal User currentUser) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
            "SELECT id, user_id, proposal_type, status, payload, expires_at FROM ai_proposals WHERE id = ?",
            id
        );
        if (rows.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Map<String, Object> proposal = rows.get(0);
        String currentStatus = (String) proposal.get("status");
        if ("CONFIRMED".equalsIgnoreCase(currentStatus)) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.CONFLICT)
                    .body(Map.of("error", "Proposal has already been confirmed", "proposalId", id.toString()));
        }
        if ("REJECTED".equalsIgnoreCase(currentStatus)) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Cannot confirm a rejected proposal", "proposalId", id.toString()));
        }

        Object expObj = proposal.get("expires_at");
        if (expObj != null) {
            Instant expInstant;
            if (expObj instanceof java.sql.Timestamp ts) {
                expInstant = ts.toInstant();
            } else {
                expInstant = Instant.parse(expObj.toString());
            }
            if (Instant.now().isAfter(expInstant)) {
                jdbcTemplate.update("UPDATE ai_proposals SET status = 'EXPIRED', updated_at = CURRENT_TIMESTAMP WHERE id = ?", id);
                return ResponseEntity.status(org.springframework.http.HttpStatus.GONE)
                        .body(Map.of("error", "Proposal has expired. Please request a new quote.", "proposalId", id.toString()));
            }
        }

        jdbcTemplate.update("UPDATE ai_proposals SET status = 'CONFIRMED', updated_at = CURRENT_TIMESTAMP WHERE id = ?", id);
        return ResponseEntity.ok(Map.of("proposalId", id.toString(), "status", "CONFIRMED", "message", "Proposal successfully confirmed. Booking request created!"));
    }

    @PostMapping("/proposals/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectProposal(@PathVariable UUID id) {
        int updated = jdbcTemplate.update(
            "UPDATE ai_proposals SET status = 'REJECTED', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            id
        );
        if (updated == 0) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("proposalId", id.toString(), "status", "REJECTED"));
    }

    // 10. Fraud & Risk Evaluation (Slice 7, FR-28)
    @PostMapping("/safety/evaluate-risk")
    public ResponseEntity<Map<String, Object>> evaluateRisk(@RequestBody Map<String, Object> request) {
        Map<String, Object> result = aiServiceClient.evaluateRisk(request);
        return ResponseEntity.ok(result);
    }

    // 11. Dispute Settlement Proposal (Slice 7, FR-29, FR-30, TC-07)
    @PostMapping("/safety/dispute-proposal")
    public ResponseEntity<Map<String, Object>> generateDisputeProposal(
            @RequestBody Map<String, Object> request,
            @AuthenticationPrincipal User currentUser) {
        Map<String, Object> proposal = aiServiceClient.generateDisputeProposal(request);

        // Also persist proposal in ai_proposals table for auditable lifecycle
        try {
            String propIdStr = (String) proposal.get("proposal_id");
            if (propIdStr == null && proposal.containsKey("id")) {
                propIdStr = proposal.get("id").toString();
            }
            if (propIdStr != null) {
                UUID proposalId = UUID.fromString(propIdStr);
                String proposalType = (String) proposal.getOrDefault("proposal_type", "DISPUTE_SETTLEMENT");
                String status = (String) proposal.getOrDefault("status", "PENDING");
                Object payloadObj = proposal.get("payload");
                String payloadJson = new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(payloadObj);

                UUID userId = currentUser != null ? currentUser.getUserId() : null;
                if (userId == null) {
                    List<UUID> uids = jdbcTemplate.queryForList("SELECT user_id FROM users LIMIT 1", UUID.class);
                    if (!uids.isEmpty()) userId = uids.get(0);
                }

                String expiresAtStr = (String) proposal.get("expires_at");
                Instant expiresAt = expiresAtStr != null ? Instant.parse(expiresAtStr) : Instant.now().plus(java.time.Duration.ofHours(24));

                Integer exists = jdbcTemplate.queryForObject("SELECT count(*) FROM ai_proposals WHERE id = ?", Integer.class, proposalId);
                if (exists != null && exists > 0) {
                    jdbcTemplate.update(
                        "UPDATE ai_proposals SET status = ?, payload = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                        status, payloadJson, proposalId
                    );
                } else {
                    jdbcTemplate.update(
                        "INSERT INTO ai_proposals (id, user_id, proposal_type, status, payload, expires_at, created_at, updated_at) " +
                        "VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
                        proposalId, userId, proposalType, status, payloadJson, expiresAt
                    );
                }
            }
        } catch (Exception ignored) {}

        return ResponseEntity.ok(proposal);
    }
}
