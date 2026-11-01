package com.rentora.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "otp_requests")
public class OtpRequest {

    @Id
    @Column(name = "otp_id", updatable = false, nullable = false)
    private UUID otpId;

    @Column(nullable = false, length = 20)
    private String phone;

    @Column(name = "otp_hash", nullable = false, length = 255)
    private String otpHash;

    @Column(nullable = false, length = 30)
    private String purpose;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(nullable = false)
    private int attempts;

    @Column(name = "resend_after", nullable = false)
    private Instant resendAfter;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public OtpRequest() {
        this.otpId = UUID.randomUUID();
        this.createdAt = Instant.now();
        this.attempts = 0;
    }

    public UUID getOtpId() { return otpId; }
    public void setOtpId(UUID otpId) { this.otpId = otpId; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getOtpHash() { return otpHash; }
    public void setOtpHash(String otpHash) { this.otpHash = otpHash; }

    public String getPurpose() { return purpose; }
    public void setPurpose(String purpose) { this.purpose = purpose; }

    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }

    public int getAttempts() { return attempts; }
    public void setAttempts(int attempts) { this.attempts = attempts; }

    public Instant getResendAfter() { return resendAfter; }
    public void setResendAfter(Instant resendAfter) { this.resendAfter = resendAfter; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
