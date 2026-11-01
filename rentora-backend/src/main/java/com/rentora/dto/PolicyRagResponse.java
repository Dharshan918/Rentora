package com.rentora.dto;

import java.util.List;

public class PolicyRagResponse {

    private String answer;
    private List<String> citations;
    private boolean abstain;
    private String provider;

    public PolicyRagResponse() {
    }

    public PolicyRagResponse(String answer, List<String> citations, boolean abstain, String provider) {
        this.answer = answer;
        this.citations = citations;
        this.abstain = abstain;
        this.provider = provider;
    }

    public String getAnswer() {
        return answer;
    }

    public void setAnswer(String answer) {
        this.answer = answer;
    }

    public List<String> getCitations() {
        return citations;
    }

    public void setCitations(List<String> citations) {
        this.citations = citations;
    }

    public boolean isAbstain() {
        return abstain;
    }

    public void setAbstain(boolean abstain) {
        this.abstain = abstain;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }
}
