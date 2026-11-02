package com.rentora.dto;

import java.time.Instant;
import java.util.UUID;

public class KycStatusResponse {
    private UUID kycId;
    private UUID userId;
    private String documentType;
    private String documentNumberMasked;
    private String status;
    private String rejectionReason;
    private Instant createdAt;
    private Instant updatedAt;

    public KycStatusResponse() {}

    public KycStatusResponse(UUID kycId, UUID userId, String documentType, String documentNumberMasked, String status, String rejectionReason, Instant createdAt, Instant updatedAt) {
        this.kycId = kycId;
        this.userId = userId;
        this.documentType = documentType;
        this.documentNumberMasked = documentNumberMasked;
        this.status = status;
        this.rejectionReason = rejectionReason;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public UUID getKycId() { return kycId; }
    public void setKycId(UUID kycId) { this.kycId = kycId; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }

    public String getDocumentNumberMasked() { return documentNumberMasked; }
    public void setDocumentNumberMasked(String documentNumberMasked) { this.documentNumberMasked = documentNumberMasked; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
