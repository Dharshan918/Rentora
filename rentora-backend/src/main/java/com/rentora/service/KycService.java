package com.rentora.service;

import com.rentora.domain.KycVerification;
import com.rentora.dto.KycStatusResponse;
import com.rentora.dto.KycSubmitRequest;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.repository.KycVerificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
public class KycService {

    private final KycVerificationRepository kycRepository;
    private final AuditService auditService;

    public KycService(KycVerificationRepository kycRepository, AuditService auditService) {
        this.kycRepository = kycRepository;
        this.auditService = auditService;
    }

    @Transactional
    public KycStatusResponse submitKyc(UUID userId, KycSubmitRequest request) {
        // Mask the document number for security (e.g. show only last 4 digits)
        String raw = request.getDocumentNumber().replaceAll("\\s+", "");
        String masked = raw.length() > 4
                ? "XXXX-XXXX-" + raw.substring(raw.length() - 4)
                : "XXXX-" + raw;

        KycVerification kyc = new KycVerification(
                userId,
                request.getDocumentType(),
                masked,
                request.getFrontImageUrl(),
                request.getBackImageUrl(),
                request.getSelfieImageUrl()
        );
        kyc.setStatus("PENDING");
        kycRepository.save(kyc);

        auditService.logAction(
                userId,
                "KYC_DOCUMENTS_SUBMITTED",
                "KycVerification",
                kyc.getKycId(),
                "{\"docType\":\"" + request.getDocumentType() + "\"}"
        );

        return toStatusResponse(kyc);
    }

    @Transactional(readOnly = true)
    public KycStatusResponse getKycStatus(UUID userId) {
        Optional<KycVerification> kycOpt = kycRepository.findTopByUserIdOrderByCreatedAtDesc(userId);
        return kycOpt.map(this::toStatusResponse).orElse(null);
    }

    @Transactional
    public KycStatusResponse reviewKyc(UUID kycId, boolean approve, String reason, UUID adminId) {
        KycVerification kyc = kycRepository.findById(kycId)
                .orElseThrow(() -> new ResourceNotFoundException("KYC record not found"));

        kyc.setStatus(approve ? "APPROVED" : "REJECTED");
        kyc.setRejectionReason(approve ? null : reason);
        kyc.setUpdatedAt(Instant.now());
        kycRepository.save(kyc);

        auditService.logAction(
                adminId,
                approve ? "KYC_APPROVED" : "KYC_REJECTED",
                "KycVerification",
                kyc.getKycId(),
                "{\"reason\":\"" + (reason != null ? reason : "") + "\"}"
        );

        return toStatusResponse(kyc);
    }

    private KycStatusResponse toStatusResponse(KycVerification k) {
        return new KycStatusResponse(
                k.getKycId(),
                k.getUserId(),
                k.getDocumentType(),
                k.getDocumentNumberMasked(),
                k.getStatus(),
                k.getRejectionReason(),
                k.getCreatedAt(),
                k.getUpdatedAt()
        );
    }
}
