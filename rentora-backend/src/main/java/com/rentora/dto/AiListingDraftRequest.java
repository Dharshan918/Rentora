package com.rentora.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class AiListingDraftRequest {

    @NotBlank(message = "Notes or description must not be blank")
    private String notes;

    private String categoryHint;
    private List<String> images;

    public AiListingDraftRequest() {
    }

    public AiListingDraftRequest(String notes, String categoryHint) {
        this.notes = notes;
        this.categoryHint = categoryHint;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getCategoryHint() {
        return categoryHint;
    }

    public void setCategoryHint(String categoryHint) {
        this.categoryHint = categoryHint;
    }

    public List<String> getImages() {
        return images;
    }

    public void setImages(List<String> images) {
        this.images = images;
    }
}
