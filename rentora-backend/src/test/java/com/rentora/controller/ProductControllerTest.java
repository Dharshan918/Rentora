package com.rentora.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rentora.domain.Category;
import com.rentora.domain.ProductCondition;
import com.rentora.dto.LoginRequest;
import com.rentora.dto.ProductCreateRequest;
import com.rentora.dto.ProductUpdateRequest;
import com.rentora.repository.CategoryRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CategoryRepository categoryRepository;

    private String loginUser(String email, String password) throws Exception {
        LoginRequest req = new LoginRequest(email, password);
        MvcResult res = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("accessToken").asText();
    }

    @Test
    @DisplayName("Public search returns active seeded products with pagination and category tree")
    public void testPublicSearchAndCategories() throws Exception {
        // Search active products
        mockMvc.perform(get("/api/v1/products")
                        .param("q", "Sony")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.content[0].title", containsString("Sony")));

        // Get category tree
        mockMvc.perform(get("/api/v1/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(5))))
                .andExpect(jsonPath("$[0].slug").isNotEmpty());
    }

    @Test
    @DisplayName("TC-03: Owner cannot edit another owner's product (returns 403 Forbidden)")
    public void testOwnerCannotEditAnotherOwnersProduct_Returns403() throws Exception {
        // 1. Owner Priya creates a listing
        String priyaToken = loginUser("owner@rentora.local", "RentoraPass123!");
        Category category = categoryRepository.findAll().get(0);

        ProductCreateRequest createReq = new ProductCreateRequest();
        createReq.setCategoryId(category.getCategoryId());
        createReq.setTitle("Priya's Personal Studio Light");
        createReq.setDescription("Professional LED soft light panel for video recording.");
        createReq.setCondition(ProductCondition.LIKE_NEW);
        createReq.setDailyPrice(new BigDecimal("450.00"));
        createReq.setDeposit(new BigDecimal("1500.00"));
        createReq.setCity("Bengaluru");
        createReq.setArea("Koramangala");

        MvcResult createRes = mockMvc.perform(post("/api/v1/products")
                        .header("Authorization", "Bearer " + priyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.productId").isNotEmpty())
                .andExpect(jsonPath("$.status", is("DRAFT")))
                .andReturn();

        String productId = objectMapper.readTree(createRes.getResponse().getContentAsString()).get("productId").asText();

        // 2. Renter Rahul (or another user) attempts to edit Priya's listing
        String rahulToken = loginUser("renter@rentora.local", "RentoraPass123!");

        ProductUpdateRequest updateReq = new ProductUpdateRequest();
        updateReq.setTitle("Hacked Title by Another User");

        mockMvc.perform(patch("/api/v1/products/" + productId)
                        .header("Authorization", "Bearer " + rahulToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code", is("UNAUTHORIZED_ACTION")))
                .andExpect(jsonPath("$.traceId").isNotEmpty());
    }

    @Test
    @DisplayName("Complete listing lifecycle: Draft -> Image Upload -> Submit -> Admin Approve -> Public Detail")
    public void testListingLifecycleFlow() throws Exception {
        String ownerToken = loginUser("owner@rentora.local", "RentoraPass123!");
        String adminToken = loginUser("admin@rentora.local", "RentoraAdmin123!");
        Category category = categoryRepository.findAll().get(0);

        // 1. Create Draft
        ProductCreateRequest createReq = new ProductCreateRequest();
        createReq.setCategoryId(category.getCategoryId());
        createReq.setTitle("Zoom H6 Handy Field Recorder");
        createReq.setDescription("6-track portable audio recorder with interchangeable microphone capsules.");
        createReq.setCondition(ProductCondition.LIKE_NEW);
        createReq.setDailyPrice(new BigDecimal("500.00"));
        createReq.setDeposit(new BigDecimal("2000.00"));
        createReq.setCity("Bengaluru");
        createReq.setArea("Indiranagar");

        MvcResult createRes = mockMvc.perform(post("/api/v1/products")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status", is("DRAFT")))
                .andReturn();

        String productId = objectMapper.readTree(createRes.getResponse().getContentAsString()).get("productId").asText();

        // 2. Upload image to Draft
        byte[] validPng = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0};
        MockMultipartFile file = new MockMultipartFile("file", "recorder.png", "image/png", validPng);

        mockMvc.perform(multipart("/api/v1/products/" + productId + "/images")
                        .file(file)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.objectKey").isNotEmpty());

        // 3. Submit listing
        mockMvc.perform(post("/api/v1/products/" + productId + "/submit")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("PENDING_REVIEW")));

        // 4. Admin inspects pending queue
        mockMvc.perform(get("/api/v1/admin/products")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(greaterThanOrEqualTo(1))));

        // 5. Admin approves listing
        mockMvc.perform(post("/api/v1/admin/products/" + productId + "/approve")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("ACTIVE")));

        // 6. Public can now view the approved listing
        mockMvc.perform(get("/api/v1/products/" + productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title", is("Zoom H6 Handy Field Recorder")))
                .andExpect(jsonPath("$.status", is("ACTIVE")));
    }
}
