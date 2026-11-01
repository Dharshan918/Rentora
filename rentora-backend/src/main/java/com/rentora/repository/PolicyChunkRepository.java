package com.rentora.repository;

import com.rentora.domain.PolicyChunk;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PolicyChunkRepository extends JpaRepository<PolicyChunk, UUID> {

    List<PolicyChunk> findAllByOrderByDisplayOrderAsc();

    List<PolicyChunk> findByDocument_CategoryAndDocument_IsActiveTrue(String category);

    @Query("SELECT c FROM PolicyChunk c WHERE LOWER(c.chunkText) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(c.sectionTitle) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<PolicyChunk> searchByKeyword(@Param("keyword") String keyword);
}
