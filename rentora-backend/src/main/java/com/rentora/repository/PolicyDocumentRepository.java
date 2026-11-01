package com.rentora.repository;

import com.rentora.domain.PolicyDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PolicyDocumentRepository extends JpaRepository<PolicyDocument, UUID> {
    List<PolicyDocument> findByIsActiveTrue();
    List<PolicyDocument> findByCategoryAndIsActiveTrue(String category);
}
