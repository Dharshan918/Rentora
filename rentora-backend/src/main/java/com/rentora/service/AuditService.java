package com.rentora.service;

import com.rentora.domain.AuditLog;
import com.rentora.repository.AuditLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional
    public void logAction(UUID actorId, String action, String entityType, UUID entityId, String metadata) {
        AuditLog log = new AuditLog(UUID.randomUUID(), actorId, action, entityType, entityId, metadata);
        auditLogRepository.save(log);
    }
}
