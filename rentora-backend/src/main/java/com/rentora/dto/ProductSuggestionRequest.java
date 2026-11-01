package com.rentora.dto;

import jakarta.validation.constraints.NotBlank;

public class ProductSuggestionRequest {

    @NotBlank(message = "Product name is required")
    private String productName;

    private String categoryHint;
    private String city;
    private String notes;

    public ProductSuggestionRequest() {}

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getCategoryHint() { return categoryHint; }
    public void setCategoryHint(String categoryHint) { this.categoryHint = categoryHint; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
