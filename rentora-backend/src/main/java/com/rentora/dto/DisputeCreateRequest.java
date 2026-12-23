package com.rentora.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public class DisputeCreateRequest {

    @NotNull(message = "bookingId is required")
    private UUID bookingId;

    @NotNull(message = "claimAmount is required")
    @DecimalMin(value = "0.0", message = "claimAmount must be non-negative")
    private BigDecimal claimAmount;

    @NotBlank(message = "disputeReason is required")
    private String disputeReason;

    private String disputeCategory; // 'DAMAGE', 'LATE_RETURN', 'WEAR_AND_TEAR', 'MISSING_ACCESSORY', 'OTHER'

    private List<String> evidenceUrls;

    public DisputeCreateRequest() {}

    public DisputeCreateRequest(UUID bookingId, BigDecimal claimAmount, String disputeReason, String disputeCategory, List<String> evidenceUrls) {
        this.bookingId = bookingId;
        this.claimAmount = claimAmount;
        this.disputeReason = disputeReason;
        this.disputeCategory = disputeCategory;
        this.evidenceUrls = evidenceUrls;
    }

    public UUID getBookingId() { return bookingId; }
    public void setBookingId(UUID bookingId) { this.bookingId = bookingId; }

    public BigDecimal getClaimAmount() { return claimAmount; }
    public void setClaimAmount(BigDecimal claimAmount) { this.claimAmount = claimAmount; }

    public String getDisputeReason() { return disputeReason; }
    public void setDisputeReason(String disputeReason) { this.disputeReason = disputeReason; }

    public String getDisputeCategory() { return disputeCategory; }
    public void setDisputeCategory(String disputeCategory) { this.disputeCategory = disputeCategory; }

    public List<String> getEvidenceUrls() { return evidenceUrls; }
    public void setEvidenceUrls(List<String> evidenceUrls) { this.evidenceUrls = evidenceUrls; }
}
