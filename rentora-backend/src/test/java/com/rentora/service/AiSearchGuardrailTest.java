package com.rentora.service;

import com.rentora.dto.*;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

class AiSearchGuardrailTest {

    private final AiServiceClient aiServiceClient = Mockito.mock(AiServiceClient.class);
    private final ProductService productService = Mockito.mock(ProductService.class);
    private final AiSearchService aiSearchService = new AiSearchService(aiServiceClient, productService);

    @Test
    @DisplayName("TC-08: AI Search must only return authentic products from backend with real UUIDs and prices")
    void shouldOnlyReturnAuthoritativeBackendProducts() {
        // Mock AI intent extraction
        Map<String, Object> mockIntent = Map.of(
                "keyword", "DSLR",
                "category_slug", "photography",
                "max_price", 1000.0,
                "city", "Bangalore",
                "conversational_reply", "Here are available cameras:"
        );
        when(aiServiceClient.extractSearchIntent(any())).thenReturn(mockIntent);

        // Real verified DB product
        UUID realId = UUID.randomUUID();
        ProductSummaryDto realProduct = new ProductSummaryDto();
        realProduct.setProductId(realId);
        realProduct.setTitle("Canon EOS 1500D DSLR");
        realProduct.setCategorySlug("photography");
        realProduct.setDailyPrice(new BigDecimal("750.00"));
        realProduct.setDeposit(new BigDecimal("3000.00"));
        realProduct.setCity("Bangalore");

        PagedResult<ProductSummaryDto> pagedResult = new PagedResult<>(
                List.of(realProduct), 0, 10, 1L, 1, true
        );
        when(productService.searchProducts(any())).thenReturn(pagedResult);

        // Execute chat query
        AiChatRequest request = new AiChatRequest("Find me a DSLR under 1000 in Bangalore");
        AiChatResponse response = aiSearchService.processChatQuery(request);

        assertNotNull(response);
        assertNotNull(response.getProducts());
        assertEquals(1, response.getProducts().size());

        // Guardrail verification: ID and price must strictly match backend data (TC-08)
        ProductSummaryDto returnedItem = response.getProducts().get(0);
        assertEquals(realId, returnedItem.getProductId());
        assertEquals(new BigDecimal("750.00"), returnedItem.getDailyPrice());
        assertEquals("Canon EOS 1500D DSLR", returnedItem.getTitle());
    }
}
