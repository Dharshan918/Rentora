package com.rentora.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class AiTrustSafetyTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("Evaluate Risk - Normal Verified User (FR-28)")
    void testEvaluateRisk_LowRisk() throws Exception {
        Map<String, Object> body = Map.of(
                "is_kyc_verified", true,
                "cart_replacement_value", 5000.0,
                "recent_booking_count_1h", 0,
                "account_age_days", 45
        );

        mockMvc.perform(post("/api/v1/ai/safety/evaluate-risk")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.risk_level", is("LOW")))
                .andExpect(jsonPath("$.recommended_action", is("ALLOW")))
                .andExpect(jsonPath("$.autonomous_action_permitted", is(false)));
    }

    @Test
    @DisplayName("Evaluate Risk - Unverified High Value Spike (FR-28)")
    void testEvaluateRisk_HighRisk() throws Exception {
        Map<String, Object> body = Map.of(
                "is_kyc_verified", false,
                "cart_replacement_value", 50000.0,
                "recent_booking_count_1h", 4,
                "account_age_days", 1
        );

        mockMvc.perform(post("/api/v1/ai/safety/evaluate-risk")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.risk_level", anyOf(is("HIGH"), is("CRITICAL"))))
                .andExpect(jsonPath("$.recommended_action", anyOf(is("MANUAL_REVIEW"), is("BLOCK"))))
                .andExpect(jsonPath("$.autonomous_action_permitted", is(false)));
    }

    @Test
    @DisplayName("Dispute Proposal - Wear & Tear Full Refund (FR-29, FR-30, TC-07)")
    void testDisputeProposal_WearAndTear() throws Exception {
        Map<String, Object> body = Map.of(
                "booking_id", "bk-test-101",
                "dispute_reason", "Normal wear and tear scratch on grip",
                "claim_amount", 1500.0,
                "security_deposit", 4000.0
        );

        mockMvc.perform(post("/api/v1/ai/safety/dispute-proposal")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.proposal_type", is("DISPUTE_SETTLEMENT")))
                .andExpect(jsonPath("$.status", is("PENDING")))
                .andExpect(jsonPath("$.payload.proposed_deduction_amount", is(0.0)))
                .andExpect(jsonPath("$.payload.proposed_refund_to_renter", is(4000.0)))
                .andExpect(jsonPath("$.autonomous_action_permitted", is(false)));
    }

    @Test
    @DisplayName("Dispute Proposal - Equipment Damage Deduction (FR-29, FR-30, TC-07)")
    void testDisputeProposal_DamageDeduction() throws Exception {
        Map<String, Object> body = Map.of(
                "booking_id", "bk-test-102",
                "dispute_reason", "Cracked display screen",
                "claim_amount", 3000.0,
                "security_deposit", 5000.0
        );

        mockMvc.perform(post("/api/v1/ai/safety/dispute-proposal")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.proposal_type", is("DISPUTE_SETTLEMENT")))
                .andExpect(jsonPath("$.status", is("PENDING")))
                .andExpect(jsonPath("$.payload.proposed_deduction_amount", greaterThan(0.0)))
                .andExpect(jsonPath("$.autonomous_action_permitted", is(false)));
    }
}
