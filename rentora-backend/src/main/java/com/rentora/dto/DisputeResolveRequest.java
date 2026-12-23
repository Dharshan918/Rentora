package com.rentora.dto;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public class DisputeResolveRequest {

    @NotBlank(message = "action is required: RESOLVE or DISMISS")
    private String action; // 'RESOLVE' or 'DISMISS'

    private BigDecimal deductionAmount;
    private BigDecimal refundAmount;
    private String resolutionNotes;

    public DisputeResolveRequest() {}

    public DisputeResolveRequest(String action, BigDecimal deductionAmount, BigDecimal refundAmount, String resolutionNotes) {
        this.action = action;
        this.deductionAmount = deductionAmount;
        this.refundAmount = refundAmount;
        this.resolutionNotes = resolutionNotes;
    }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public BigDecimal getDeductionAmount() { return deductionAmount; }
    public void setDeductionAmount(BigDecimal deductionAmount) { this.deductionAmount = deductionAmount; }

    public BigDecimal getRefundAmount() { return refundAmount; }
    public void setRefundAmount(BigDecimal refundAmount) { this.refundAmount = refundAmount; }

    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }
}
