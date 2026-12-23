package com.rentora.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "disputes")
public class Dispute {

    @Id
    @Column(name = "dispute_id", updatable = false, nullable = false)
    private UUID disputeId;

    @Column(name = "booking_id", nullable = false)
    private UUID bookingId;

    @Column(name = "initiator_id", nullable = false)
    private UUID initiatorId;

    @Column(name = "respondent_id", nullable = false)
    private UUID respondentId;

    @Column(name = "claim_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal claimAmount;

    @Column(name = "dispute_reason", nullable = false, columnDefinition = "TEXT")
    private String disputeReason;

    @Column(name = "dispute_category", nullable = false, length = 50)
    private String disputeCategory; // 'DAMAGE', 'LATE_RETURN', 'WEAR_AND_TEAR', 'MISSING_ACCESSORY', 'OTHER'

    @Column(name = "evidence_urls", columnDefinition = "TEXT")
    private String evidenceUrls; // JSON string e.g. "[]"

    @Column(name = "status", nullable = false, length = 30)
    private String status; // 'OPEN', 'UNDER_REVIEW', 'PROPOSED', 'RESOLVED', 'DISMISSED'

    @Column(name = "deduction_amount", precision = 12, scale = 2)
    private BigDecimal deductionAmount;

    @Column(name = "refund_amount", precision = 12, scale = 2)
    private BigDecimal refundAmount;

    @Column(name = "resolution_notes", columnDefinition = "TEXT")
    private String resolutionNotes;

    @Column(name = "resolved_by")
    private UUID resolvedBy;

    @Column(name = "resolved_at")
    private Instant resolvedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Dispute() {
        this.disputeId = UUID.randomUUID();
        this.status = "OPEN";
        this.deductionAmount = BigDecimal.ZERO;
        this.refundAmount = BigDecimal.ZERO;
        this.evidenceUrls = "[]";
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public Dispute(UUID bookingId, UUID initiatorId, UUID respondentId, BigDecimal claimAmount, String disputeReason, String disputeCategory, String evidenceUrls) {
        this.disputeId = UUID.randomUUID();
        this.bookingId = bookingId;
        this.initiatorId = initiatorId;
        this.respondentId = respondentId;
        this.claimAmount = claimAmount;
        this.disputeReason = disputeReason;
        this.disputeCategory = disputeCategory;
        this.evidenceUrls = evidenceUrls != null ? evidenceUrls : "[]";
        this.status = "OPEN";
        this.deductionAmount = BigDecimal.ZERO;
        this.refundAmount = BigDecimal.ZERO;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public UUID getDisputeId() { return disputeId; }
    public void setDisputeId(UUID disputeId) { this.disputeId = disputeId; }

    public UUID getBookingId() { return bookingId; }
    public void setBookingId(UUID bookingId) { this.bookingId = bookingId; }

    public UUID getInitiatorId() { return initiatorId; }
    public void setInitiatorId(UUID initiatorId) { this.initiatorId = initiatorId; }

    public UUID getRespondentId() { return respondentId; }
    public void setRespondentId(UUID respondentId) { this.respondentId = respondentId; }

    public BigDecimal getClaimAmount() { return claimAmount; }
    public void setClaimAmount(BigDecimal claimAmount) { this.claimAmount = claimAmount; }

    public String getDisputeReason() { return disputeReason; }
    public void setDisputeReason(String disputeReason) { this.disputeReason = disputeReason; }

    public String getDisputeCategory() { return disputeCategory; }
    public void setDisputeCategory(String disputeCategory) { this.disputeCategory = disputeCategory; }

    public String getEvidenceUrls() { return evidenceUrls; }
    public void setEvidenceUrls(String evidenceUrls) { this.evidenceUrls = evidenceUrls; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public BigDecimal getDeductionAmount() { return deductionAmount; }
    public void setDeductionAmount(BigDecimal deductionAmount) { this.deductionAmount = deductionAmount; }

    public BigDecimal getRefundAmount() { return refundAmount; }
    public void setRefundAmount(BigDecimal refundAmount) { this.refundAmount = refundAmount; }

    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }

    public UUID getResolvedBy() { return resolvedBy; }
    public void setResolvedBy(UUID resolvedBy) { this.resolvedBy = resolvedBy; }

    public Instant getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
