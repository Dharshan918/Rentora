package com.rentora.service;

import com.rentora.domain.PolicyChunk;
import com.rentora.domain.PolicyDocument;
import com.rentora.dto.*;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class AiResilienceTest {

    // Construct client pointing to unreachable port to simulate AI service downtime / timeout (TC-07)
    private final AiServiceClient client = new AiServiceClient("http://127.0.0.1:59999");

    @Test
    @DisplayName("TC-07: Should fallback gracefully when AI service is offline for listing draft")
    void shouldFallbackWhenAiOfflineForListingDraft() {
        AiListingDraftRequest request = new AiListingDraftRequest(
                "Sony Alpha A7 III mirrorless camera with 28-70mm lens, minor body scratches, battery included",
                "photography"
        );

        AiListingDraftResponse response = client.generateListingDraft(request);

        assertNotNull(response);
        assertNotNull(response.getTitle());
        assertTrue(response.getTitle().contains("Sony Alpha") || response.getTitle().contains("Rental Item"));
        assertEquals("photography", response.getSuggestedCategorySlug());
        assertNotNull(response.getSuggestedDailyPrice());
        assertTrue(response.getSuggestedDailyPrice().compareTo(BigDecimal.ZERO) > 0);
        assertNotNull(response.getSuggestedDeposit());
        assertTrue(response.getSuggestedDeposit().compareTo(BigDecimal.ZERO) > 0);
        assertTrue(response.getProvider().contains("fallback"));
    }

    @Test
    @DisplayName("TC-07: Should fallback gracefully when AI service is offline for search intent")
    void shouldFallbackWhenAiOfflineForSearchIntent() {
        AiChatRequest request = new AiChatRequest("Looking for a tent under 800 per day in Bangalore");

        Map<String, Object> intent = client.extractSearchIntent(request);

        assertNotNull(intent);
        assertEquals("sports-equipment", intent.get("category_slug"));
        assertEquals(800.0, intent.get("max_price"));
        assertEquals("Bangalore", intent.get("city"));
        assertTrue(intent.get("provider").toString().contains("fallback"));
    }

    @Test
    @DisplayName("TC-07: Should fallback gracefully when AI service is offline for policy RAG")
    void shouldFallbackWhenAiOfflineForPolicyRag() {
        PolicyDocument doc = new PolicyDocument();
        doc.setDocumentId(UUID.randomUUID());
        doc.setTitle("Deposit Policy");
        doc.setCategory("DEPOSIT");

        PolicyChunk chunk = new PolicyChunk();
        chunk.setChunkId(UUID.randomUUID());
        chunk.setDocument(doc);
        chunk.setSectionTitle("Security Deposit Refund");
        chunk.setChunkText("Security deposit is released within 3-5 business days after check-out.");
        chunk.setCitationReference("Deposit Policy §2.4");

        PolicyRagResponse response = client.queryPolicyRag("How long does deposit refund take?", List.of(chunk));

        assertNotNull(response);
        assertNotNull(response.getAnswer());
        assertFalse(response.isAbstain());
        assertTrue(response.getCitations().contains("Deposit Policy §2.4"));
        assertTrue(response.getProvider().contains("fallback"));
    }
}
