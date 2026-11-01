package com.rentora.repository;

import com.rentora.domain.ProductSuggestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ProductSuggestionRepository extends JpaRepository<ProductSuggestion, UUID> {
}
