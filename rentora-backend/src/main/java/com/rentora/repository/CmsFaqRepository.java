package com.rentora.repository;

import com.rentora.domain.CmsFaq;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CmsFaqRepository extends JpaRepository<CmsFaq, UUID> {
    List<CmsFaq> findByIsActiveTrueOrderByDisplayOrderAsc();
    List<CmsFaq> findByCategoryAndIsActiveTrueOrderByDisplayOrderAsc(String category);
}
