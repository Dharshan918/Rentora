package com.rentora.service.payment;

import com.rentora.domain.PaymentProvider;
import java.math.BigDecimal;
import java.util.UUID;

public interface PaymentGateway {
    PaymentProvider getProvider();
    String createOrder(UUID bookingId, BigDecimal amount, String currency, String receipt);
    boolean verifySignature(String orderId, String paymentId, String signature);
    boolean verifyWebhookSignature(String payload, String signatureHeader);
    String processRefund(String paymentId, BigDecimal amount, String reason);
    String getKeyId();
}
