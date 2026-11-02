package com.rentora.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "kyc_verifications")
public class KycVerification {

    @Id
    @Column(name = "kyc_id", updatable = false, nullable = false)
    private UUID kycId;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "document_type", nullable = false, length = 50)
    private String documentType;

    @Column(name = "document_number_masked", length = 50)
    private String documentNumberMasked;

    @Column(name = "front_image_url", nullable = false, length = 255)
    private String frontImageUrl;

    @Column(name = "back_image_url", length = 255)
    private String backImageUrl;

    @Column(name = "selfie_image_url", length = 255)
    private String selfieImageUrl;

    @Column(nullable = false, length = 50)
    private String status;

    @Column(name = "rejection_reason", length = 255)
    private String rejectionReason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    public KycVerification() {
        this.kycId = UUID.randomUUID();
        this.status = "PENDING";
        this.createdAt = Instant.now();
    }

    public KycVerification(UUID userId, String documentType, String documentNumberMasked, String frontImageUrl, String backImageUrl, String selfieImageUrl) {
        this.kycId = UUID.randomUUID();
        this.userId = userId;
        this.documentType = documentType;
        this.documentNumberMasked = documentNumberMasked;
        this.frontImageUrl = frontImageUrl;
        this.backImageUrl = backImageUrl;
        this.selfieImageUrl = selfieImageUrl;
        this.status = "PENDING";
        this.createdAt = Instant.now();
    }

    public UUID getKycId() { return kycId; }
    public void setKycId(UUID kycId) { this.kycId = kycId; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }

    public String getDocumentNumberMasked() { return documentNumberMasked; }
    public void setDocumentNumberMasked(String documentNumberMasked) { this.documentNumberMasked = documentNumberMasked; }

    public String getFrontImageUrl() { return frontImageUrl; }
    public void setFrontImageUrl(String frontImageUrl) { this.frontImageUrl = frontImageUrl; }

    public String getBackImageUrl() { return backImageUrl; }
    public void setBackImageUrl(String backImageUrl) { this.backImageUrl = backImageUrl; }

    public String getSelfieImageUrl() { return selfieImageUrl; }
    public void setSelfieImageUrl(String selfieImageUrl) { this.selfieImageUrl = selfieImageUrl; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
