package com.rentora.dto;

import java.time.Instant;

public class SendOtpResponse {
    private String phone;
    private int cooldownSeconds;
    private Instant expiresAt;
    private String message;

    public SendOtpResponse() {}

    public SendOtpResponse(String phone, int cooldownSeconds, Instant expiresAt, String message) {
        this.phone = phone;
        this.cooldownSeconds = cooldownSeconds;
        this.expiresAt = expiresAt;
        this.message = message;
    }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public int getCooldownSeconds() { return cooldownSeconds; }
    public void setCooldownSeconds(int cooldownSeconds) { this.cooldownSeconds = cooldownSeconds; }

    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
