package com.rentora.dto;

import java.util.UUID;

public class CmsFaqDto {
    private UUID faqId;
    private String question;
    private String answer;
    private String category;
    private int displayOrder;

    public CmsFaqDto() {}

    public CmsFaqDto(UUID faqId, String question, String answer, String category, int displayOrder) {
        this.faqId = faqId;
        this.question = question;
        this.answer = answer;
        this.category = category;
        this.displayOrder = displayOrder;
    }

    public UUID getFaqId() { return faqId; }
    public void setFaqId(UUID faqId) { this.faqId = faqId; }

    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }

    public String getAnswer() { return answer; }
    public void setAnswer(String answer) { this.answer = answer; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
}
