package com.rentora.service.payment;

import com.rentora.domain.PaymentProvider;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.UUID;

@Component
public class MockPaymentGateway implements PaymentGateway {

    private final String mockSecret = "mock_secret_key_rentora_sandbox_2026";
    private final String mockKeyId = "rzp_test_rentora_mock_key";

    @Override
    public PaymentProvider getProvider() {
        return PaymentProvider.MOCK;
    }

    @Override
    public String createOrder(UUID bookingId, BigDecimal amount, String currency, String receipt) {
        return "order_mock_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
    }

    @Override
    public boolean verifySignature(String orderId, String paymentId, String signature) {
        if (signature == null || orderId == null || paymentId == null) {
            return false;
        }
        // In mock mode, accept "test_valid_signature" or calculate actual HMAC
        if ("test_valid_signature".equals(signature) || "mock_signature_ok".equals(signature)) {
            return true;
        }
        return computeHmac(orderId + "|" + paymentId, mockSecret).equalsIgnoreCase(signature);
    }

    @Override
    public boolean verifyWebhookSignature(String payload, String signatureHeader) {
        if (payload == null || signatureHeader == null) {
            return false;
        }
        if ("test_valid_signature".equals(signatureHeader)) {
            return true;
        }
        return computeHmac(payload, mockSecret).equalsIgnoreCase(signatureHeader);
    }

    @Override
    public String processRefund(String paymentId, BigDecimal amount, String reason) {
        return "rfnd_mock_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
    }

    @Override
    public String getKeyId() {
        return mockKeyId;
    }

    public String computeHmac(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] raw = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(raw);
        } catch (Exception e) {
            throw new RuntimeException("HMAC computation failed", e);
        }
    }
}
