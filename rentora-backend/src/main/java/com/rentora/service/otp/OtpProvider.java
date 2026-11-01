package com.rentora.service.otp;

public interface OtpProvider {
    void sendOtp(String phone, String otp, String purpose);
}
