package com.rentora.repository;

import com.rentora.domain.UserAddress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserAddressRepository extends JpaRepository<UserAddress, UUID> {
    List<UserAddress> findByUser_UserIdOrderByCreatedAtDesc(UUID userId);
    Optional<UserAddress> findByAddressIdAndUser_UserId(UUID addressId, UUID userId);
}
