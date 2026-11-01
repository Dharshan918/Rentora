package com.rentora.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rentora.dto.AddressRequest;
import com.rentora.dto.LoginRequest;
import com.rentora.dto.UpdateProfileRequest;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("Authenticated user can view their profile and update information")
    public void testGetAndUpdateProfile() throws Exception {
        LoginRequest loginRequest = new LoginRequest("renter@rentora.local", "RentoraPass123!");

        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        String token = objectMapper.readTree(loginResult.getResponse().getContentAsString()).get("accessToken").asText();

        // Get profile
        mockMvc.perform(get("/api/v1/users/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("renter@rentora.local")))
                .andExpect(jsonPath("$.name", is("Rahul Sharma (Demo Renter)")))
                .andExpect(jsonPath("$.addresses", hasSize(greaterThanOrEqualTo(1))));

        // Update profile
        UpdateProfileRequest updateReq = new UpdateProfileRequest("Rahul S. Sharma", "+91 99999 88888");
        mockMvc.perform(put("/api/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Rahul S. Sharma")))
                .andExpect(jsonPath("$.phone", is("+91 99999 88888")));

        // Add new address
        AddressRequest addressReq = new AddressRequest();
        addressReq.setLabel("Office");
        addressReq.setAddressLine("Prestige Tech Park, Marathahalli");
        addressReq.setCity("Bengaluru");
        addressReq.setState("Karnataka");
        addressReq.setPostalCode("560103");
        addressReq.setLatitude(new BigDecimal("12.9372"));
        addressReq.setLongitude(new BigDecimal("77.6918"));
        addressReq.setDefault(false);

        mockMvc.perform(post("/api/v1/users/me/addresses")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addressReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.label", is("Office")))
                .andExpect(jsonPath("$.city", is("Bengaluru")));
    }
}
