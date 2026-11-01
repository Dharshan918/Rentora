package com.rentora.repository;

import com.rentora.domain.CmsCity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CmsCityRepository extends JpaRepository<CmsCity, UUID> {
    List<CmsCity> findByIsActiveTrueOrderByDisplayOrderAsc();
    Optional<CmsCity> findBySlugIgnoreCase(String slug);
    Optional<CmsCity> findByPincode(String pincode);
}
