package com.rentora.service;

import com.rentora.domain.PolicyChunk;
import com.rentora.domain.PolicyDocument;
import com.rentora.dto.PolicyRagRequest;
import com.rentora.dto.PolicyRagResponse;
import com.rentora.repository.PolicyChunkRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

class PolicyRagTest {

    private final PolicyChunkRepository chunkRepository = Mockito.mock(PolicyChunkRepository.class);
    // Use the fallback client to test deterministic RAG grounding and abstaining logic (TC-09)
    private final AiServiceClient aiServiceClient = new AiServiceClient("http://127.0.0.1:59999");
    private PolicyRagService policyRagService;

    @BeforeEach
    void setUp() {
        policyRagService = new PolicyRagService(chunkRepository, aiServiceClient);

        PolicyDocument doc = new PolicyDocument();
        doc.setDocumentId(UUID.randomUUID());
        doc.setTitle("Deposit and Damage Terms");
        doc.setCategory("DAMAGE");

        PolicyChunk chunk1 = new PolicyChunk();
        chunk1.setChunkId(UUID.randomUUID());
        chunk1.setDocument(doc);
        chunk1.setSectionTitle("Normal Wear and Tear vs Damage");
        chunk1.setChunkText("Normal cosmetic wear and tear naturally resulting from reasonable usage cannot be deducted from deposits.");
        chunk1.setCitationReference("Damage Policy §2.1");

        PolicyChunk chunk2 = new PolicyChunk();
        chunk2.setChunkId(UUID.randomUUID());
        chunk2.setDocument(doc);
        chunk2.setSectionTitle("Security Deposit Refund");
        chunk2.setChunkText("The security deposit is released automatically within 3-5 business days upon check-out completion.");
        chunk2.setCitationReference("Deposit Policy §2.4");

        when(chunkRepository.findAllByOrderByDisplayOrderAsc()).thenReturn(List.of(chunk1, chunk2));
    }

    @Test
    @DisplayName("TC-09: Policy RAG must provide grounded answer with source citations")
    void shouldReturnAnswerWithCitationsForValidPolicyQuestion() {
        PolicyRagRequest request = new PolicyRagRequest("Can normal wear and tear be deducted from my deposit?");
        PolicyRagResponse response = policyRagService.answerPolicyQuestion(request);

        assertNotNull(response);
        assertFalse(response.isAbstain(), "Should answer grounded question");
        assertNotNull(response.getAnswer());
        assertTrue(response.getCitations().contains("Damage Policy §2.1") || response.getCitations().contains("Deposit Policy §2.4"));
    }

    @Test
    @DisplayName("TC-09: Policy RAG must abstain when question is out of scope")
    void shouldAbstainWhenQuestionIsOutOfScope() {
        PolicyRagRequest request = new PolicyRagRequest("What is the stock price of Apple today?");
        PolicyRagResponse response = policyRagService.answerPolicyQuestion(request);

        assertNotNull(response);
        assertTrue(response.isAbstain(), "Must abstain on out-of-scope question");
        assertTrue(response.getCitations().isEmpty(), "No citations should be fabricated");
        assertTrue(response.getAnswer().toLowerCase().contains("not have enough") || response.getAnswer().toLowerCase().contains("unable to find"));
    }
}
