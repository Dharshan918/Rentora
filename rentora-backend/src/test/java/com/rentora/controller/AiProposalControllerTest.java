package com.rentora.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rentora.dto.LoginRequest;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class AiProposalControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String getAuthToken() throws Exception {
        LoginRequest loginRequest = new LoginRequest("renter@rentora.local", "RentoraPass123!");
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(loginResult.getResponse().getContentAsString()).get("accessToken").asText();
    }

    @Test
    @DisplayName("Proposal lifecycle: Create -> Get -> Confirm -> Prevent Double-Confirm (Human-in-the-Loop)")
    void testProposalLifecycle_Success() throws Exception {
        String token = getAuthToken();
        UUID proposalId = UUID.randomUUID();
        Map<String, Object> body = Map.of(
                "id", proposalId.toString(),
                "proposal_type", "BOOKING",
                "status", "PENDING",
                "payload", Map.of(
                        "product_title", "Sony Alpha A7 Camera",
                        "start_date", "2026-11-20",
                        "end_date", "2026-11-22",
                        "total_amount", 3000.0,
                        "deposit_amount", 5000.0
                ),
                "expires_at", Instant.now().plusSeconds(900).toString()
        );

        // 1. Create Proposal
        mockMvc.perform(post("/api/v1/ai/proposals")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(proposalId.toString()))
                .andExpect(jsonPath("$.status").value("PENDING"));

        // 2. Fetch Proposal
        mockMvc.perform(get("/api/v1/ai/proposals/" + proposalId)
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(proposalId.toString()))
                .andExpect(jsonPath("$.status").value("PENDING"));

        // 3. Confirm Proposal
        mockMvc.perform(post("/api/v1/ai/proposals/" + proposalId + "/confirm")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        // 4. Reject Double Confirmation (409 Conflict)
        mockMvc.perform(post("/api/v1/ai/proposals/" + proposalId + "/confirm")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Confirming expired proposal is rejected with 410 Gone")
    void testConfirmExpiredProposal_Returns410() throws Exception {
        String token = getAuthToken();
        UUID expiredProposalId = UUID.randomUUID();
        Map<String, Object> body = Map.of(
                "id", expiredProposalId.toString(),
                "proposal_type", "BOOKING",
                "status", "PENDING",
                "payload", Map.of("product_title", "Old Canon Lens"),
                "expires_at", Instant.now().minusSeconds(300).toString() // Already expired
        );

        mockMvc.perform(post("/api/v1/ai/proposals")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk());

        // Attempt confirm on expired proposal
        mockMvc.perform(post("/api/v1/ai/proposals/" + expiredProposalId + "/confirm")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isGone());
    }
}
