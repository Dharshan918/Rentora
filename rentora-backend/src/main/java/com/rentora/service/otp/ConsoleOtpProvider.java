package com.rentora.service.otp;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * Console/Dev provider for FR-24.
 * In dev/test environments, prints the one-time code to standard log
 * to enable automated testing and developer verification without third-party SMS billing.
 */
@Component
public class ConsoleOtpProvider implements OtpProvider {

    private static final Logger log = LoggerFactory.getLogger(ConsoleOtpProvider.class);

    @Override
    public void sendOtp(String phone, String otp, String purpose) {
        log.info("[OTP_DEV_DISPATCH] Sent 6-digit OTP [{}] to mobile number [{}] for purpose [{}]",
                otp, phone, purpose);
    }
}
