package com.rentora.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rentora.domain.Booking;
import com.rentora.domain.Dispute;
import com.rentora.domain.User;
import com.rentora.dto.DisputeCreateRequest;
import com.rentora.dto.DisputeDto;
import com.rentora.dto.DisputeResolveRequest;
import com.rentora.exception.ConflictException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.exception.UnauthorizedActionException;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.DisputeRepository;
import com.rentora.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class DisputeService {

    private final DisputeRepository disputeRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;

    public DisputeService(
            DisputeRepository disputeRepository,
            BookingRepository bookingRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            ObjectMapper objectMapper) {
        this.disputeRepository = disputeRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public DisputeDto createDispute(UUID initiatorId, DisputeCreateRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + request.getBookingId()));

        UUID renterId = booking.getRenter().getUserId();
        UUID ownerId = booking.getProduct().getOwner().getUserId();

        UUID respondentId;
        if (initiatorId.equals(renterId)) {
            respondentId = ownerId;
        } else if (initiatorId.equals(ownerId)) {
            respondentId = renterId;
        } else {
            throw new UnauthorizedActionException("Only parties to this booking can initiate a dispute.");
        }

        // Check if there is already an active dispute on this booking
        List<Dispute> existing = disputeRepository.findByBookingId(booking.getBookingId());
        boolean hasActive = existing.stream().anyMatch(d -> !"RESOLVED".equals(d.getStatus()) && !"DISMISSED".equals(d.getStatus()));
        if (hasActive) {
            throw new ConflictException("An active dispute is already in progress for this booking.");
        }

        String evidenceJson = "[]";
        if (request.getEvidenceUrls() != null && !request.getEvidenceUrls().isEmpty()) {
            try {
                evidenceJson = objectMapper.writeValueAsString(request.getEvidenceUrls());
            } catch (Exception ignored) {}
        }

        String category = request.getDisputeCategory() != null ? request.getDisputeCategory() : "DAMAGE";

        Dispute dispute = new Dispute(
                booking.getBookingId(),
                initiatorId,
                respondentId,
                request.getClaimAmount(),
                request.getDisputeReason(),
                category,
                evidenceJson
        );

        Dispute saved = disputeRepository.save(dispute);

        // Notify respondent
        User initiator = userRepository.findById(initiatorId).orElse(null);
        String initiatorName = initiator != null ? initiator.getName() : "A party";
        notificationService.createNotification(
                respondentId,
                "Dispute Opened ⚠️",
                initiatorName + " opened a dispute regarding booking #" + booking.getBookingId().toString().substring(0, 8) + ": " + request.getDisputeReason(),
                "DISPUTE_ALERT",
                "/disputes/" + saved.getDisputeId()
        );

        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<DisputeDto> getUserDisputes(UUID userId) {
        return disputeRepository.findByUserInvolved(userId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DisputeDto getDispute(UUID disputeId, UUID userId, boolean isAdmin) {
        Dispute dispute = disputeRepository.findById(disputeId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispute not found: " + disputeId));

        if (!isAdmin && !dispute.getInitiatorId().equals(userId) && !dispute.getRespondentId().equals(userId)) {
            throw new UnauthorizedActionException("Access denied to this dispute.");
        }

        return toDto(dispute);
    }

    @Transactional(readOnly = true)
    public List<DisputeDto> getAllDisputesAdmin(String status) {
        List<Dispute> disputes;
        if (status != null && !status.isBlank()) {
            disputes = disputeRepository.findByStatusOrderByCreatedAtDesc(status.toUpperCase());
        } else {
            disputes = disputeRepository.findAllByOrderByCreatedAtDesc();
        }
        return disputes.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public DisputeDto resolveDispute(UUID adminId, UUID disputeId, DisputeResolveRequest request) {
        Dispute dispute = disputeRepository.findById(disputeId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispute not found: " + disputeId));

        if ("RESOLVED".equals(dispute.getStatus()) || "DISMISSED".equals(dispute.getStatus())) {
            throw new ConflictException("Dispute has already been concluded.");
        }

        String newStatus = "DISMISS".equalsIgnoreCase(request.getAction()) ? "DISMISSED" : "RESOLVED";
        dispute.setStatus(newStatus);
        dispute.setDeductionAmount(request.getDeductionAmount() != null ? request.getDeductionAmount() : BigDecimal.ZERO);
        dispute.setRefundAmount(request.getRefundAmount() != null ? request.getRefundAmount() : BigDecimal.ZERO);
        dispute.setResolutionNotes(request.getResolutionNotes());
        dispute.setResolvedBy(adminId);
        dispute.setResolvedAt(Instant.now());
        dispute.setUpdatedAt(Instant.now());

        Dispute saved = disputeRepository.save(dispute);

        // Notify both parties of resolution
        String note = request.getResolutionNotes() != null ? request.getResolutionNotes() : "Dispute concluded by administrator.";
        notificationService.createNotification(
                dispute.getInitiatorId(),
                "Dispute Decision " + newStatus,
                "Your dispute for booking #" + dispute.getBookingId().toString().substring(0, 8) + " has been " + newStatus.toLowerCase() + ". Note: " + note,
                "DISPUTE_ALERT",
                "/disputes/" + disputeId
        );
        notificationService.createNotification(
                dispute.getRespondentId(),
                "Dispute Decision " + newStatus,
                "The dispute for booking #" + dispute.getBookingId().toString().substring(0, 8) + " has been " + newStatus.toLowerCase() + ". Note: " + note,
                "DISPUTE_ALERT",
                "/disputes/" + disputeId
        );

        return toDto(saved);
    }

    private DisputeDto toDto(Dispute d) {
        DisputeDto dto = new DisputeDto();
        dto.setDisputeId(d.getDisputeId());
        dto.setBookingId(d.getBookingId());
        dto.setInitiatorId(d.getInitiatorId());
        dto.setInitiatorName(userRepository.findById(d.getInitiatorId()).map(User::getName).orElse("User"));
        dto.setRespondentId(d.getRespondentId());
        dto.setRespondentName(userRepository.findById(d.getRespondentId()).map(User::getName).orElse("User"));
        dto.setClaimAmount(d.getClaimAmount());
        dto.setDisputeReason(d.getDisputeReason());
        dto.setDisputeCategory(d.getDisputeCategory());

        List<String> urls = Collections.emptyList();
        if (d.getEvidenceUrls() != null && !d.getEvidenceUrls().isBlank()) {
            try {
                urls = objectMapper.readValue(d.getEvidenceUrls(), new TypeReference<List<String>>() {});
            } catch (Exception ignored) {}
        }
        dto.setEvidenceUrls(urls);
        dto.setStatus(d.getStatus());
        dto.setDeductionAmount(d.getDeductionAmount());
        dto.setRefundAmount(d.getRefundAmount());
        dto.setResolutionNotes(d.getResolutionNotes());
        dto.setResolvedBy(d.getResolvedBy());
        dto.setResolvedAt(d.getResolvedAt());
        dto.setCreatedAt(d.getCreatedAt());
        dto.setUpdatedAt(d.getUpdatedAt());
        return dto;
    }
}
