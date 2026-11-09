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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class InternalAiToolControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private static final String VALID_SECRET = "rentora_internal_ai_secret_key_change_in_prod";

    @Test
    @DisplayName("Internal Tool API rejects requests without valid secret (401)")
    void testSearchListings_WithoutSecret_Returns401() throws Exception {
        mockMvc.perform(post("/internal/ai/tools/search-listings")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Internal Tool API allows authorized search with secret")
    void testSearchListings_WithValidSecret_Returns200() throws Exception {
        Map<String, Object> body = Map.of("limit", 5);

        mockMvc.perform(post("/internal/ai/tools/search-listings")
                .header("X-Rentora-Internal-Secret", VALID_SECRET)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").exists())
                .andExpect(jsonPath("$.items").isArray());
    }
}
