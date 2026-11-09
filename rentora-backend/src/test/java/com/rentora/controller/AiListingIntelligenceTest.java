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
public class AiListingIntelligenceTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("Competitive Pricing Suggestion (FR-19)")
    void testSuggestPricing_Success() throws Exception {
        Map<String, Object> body = Map.of(
                "category_slug", "photography",
                "condition", "LIKE_NEW",
                "city", "Bangalore"
        );

        mockMvc.perform(post("/api/v1/ai/pricing/suggest")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.suggested_daily_price", greaterThan(0.0)))
                .andExpect(jsonPath("$.price_range_low", greaterThanOrEqualTo(50.0)))
                .andExpect(jsonPath("$.suggested_deposit", greaterThan(0.0)));
    }

    @Test
    @DisplayName("Listing Quality Evaluation & Scoring (FR-21)")
    void testCalculateQualityScore_Success() throws Exception {
        Map<String, Object> body = Map.of(
                "title", "Sony Alpha A7 III 4K Mirrorless Camera Kit with Prime Lens",
                "description", "Includes 2 original batteries, high-speed charger, lens hood, 64GB SD card, and protective camera bag.",
                "daily_price", 950.0,
                "deposit", 5000.0,
                "rental_terms", "Return with all accessories. Government ID verification required.",
                "images_count", 3
        );

        mockMvc.perform(post("/api/v1/ai/listing/quality-score")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score", greaterThanOrEqualTo(60)))
                .andExpect(jsonPath("$.grade", notNullValue()));
    }

    @Test
    @DisplayName("Knowledge Studio Policy Conflict Detection (FR-23, FR-24)")
    void testPolicyConflictCheck_DetectsConflict() throws Exception {
        Map<String, Object> body = Map.of(
                "title", "Custom Cancellation & Deposit Policy",
                "content", "Security deposits are strictly non-refundable and kept in case of any cancellation."
        );

        mockMvc.perform(post("/api/v1/ai/admin/policy/conflict-check")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.has_conflict").value(true));
    }
}
