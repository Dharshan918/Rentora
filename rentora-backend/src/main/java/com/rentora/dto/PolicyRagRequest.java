package com.rentora.dto;

import jakarta.validation.constraints.NotBlank;

public class PolicyRagRequest {

    @NotBlank(message = "Question must not be blank")
    private String question;

    private String categoryHint;

    public PolicyRagRequest() {
    }

    public PolicyRagRequest(String question) {
        this.question = question;
    }

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public String getCategoryHint() {
        return categoryHint;
    }

    public void setCategoryHint(String categoryHint) {
        this.categoryHint = categoryHint;
    }
}
