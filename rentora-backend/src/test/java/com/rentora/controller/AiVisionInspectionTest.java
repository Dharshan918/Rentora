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
public class AiVisionInspectionTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("Multimodal Vision Search (FR-15, FR-25)")
    void testVisionSearch_Success() throws Exception {
        Map<String, Object> body = Map.of(
                "filename", "sony_a7_camera_kit.jpg",
                "city", "Bangalore"
        );

        mockMvc.perform(post("/api/v1/ai/vision/search")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.query_visual_analysis", notNullValue()))
                .andExpect(jsonPath("$.query_visual_analysis.category_slug", is("photography")))
                .andExpect(jsonPath("$.disclaimer", containsString("Grounded")));
    }

    @Test
    @DisplayName("CV Handover Condition Inspection - Clean Match (FR-26, TC-07)")
    void testConditionInspection_CleanMatch() throws Exception {
        Map<String, Object> body = Map.of(
                "pre_image_url", "https://storage.rentora.local/inspections/pre_cam.jpg",
                "post_image_url", "https://storage.rentora.local/inspections/post_cam.jpg",
                "damage_description_hint", "Returned in original condition, normal handling dust"
        );

        mockMvc.perform(post("/api/v1/ai/vision/inspect-condition")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assessment", is("MATCH")))
                .andExpect(jsonPath("$.autonomous_action_permitted", is(false)))
                .andExpect(jsonPath("$.disclaimer", containsString("ADVISORY")));
    }

    @Test
    @DisplayName("CV Condition Inspection - Damage Detected (Advisory Only Invariant, TC-07)")
    void testConditionInspection_DamageDetected_AdvisoryOnly() throws Exception {
        Map<String, Object> body = Map.of(
                "pre_image_url", "https://storage.rentora.local/inspections/pre_drill.jpg",
                "post_image_url", "https://storage.rentora.local/inspections/post_drill.jpg",
                "damage_description_hint", "Severe crack on casing and missing auxiliary handle"
        );

        mockMvc.perform(post("/api/v1/ai/vision/inspect-condition")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assessment", is("DAMAGE_DETECTED")))
                .andExpect(jsonPath("$.damage_score", greaterThan(0.50)))
                .andExpect(jsonPath("$.autonomous_action_permitted", is(false)))
                .andExpect(jsonPath("$.disclaimer", containsString("ADVISORY")));
    }
}
