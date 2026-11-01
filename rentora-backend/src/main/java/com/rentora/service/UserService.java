package com.rentora.service;

import com.rentora.domain.User;
import com.rentora.domain.UserAddress;
import com.rentora.dto.AddressDto;
import com.rentora.dto.AddressRequest;
import com.rentora.dto.UpdateProfileRequest;
import com.rentora.dto.UserProfileResponse;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.repository.UserAddressRepository;
import com.rentora.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserAddressRepository addressRepository;
    private final AuditService auditService;

    public UserService(
            UserRepository userRepository,
            UserAddressRepository addressRepository,
            AuditService auditService) {
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        List<AddressDto> addresses = addressRepository.findByUser_UserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toAddressDto)
                .collect(Collectors.toList());

        return new UserProfileResponse(
                user.getUserId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRolesList(),
                user.getAccountStatus(),
                user.getCreatedAt(),
                addresses
        );
    }

    @Transactional
    public UserProfileResponse updateProfile(UUID userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            user.setName(request.getName().trim());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone().trim());
        }

        User updatedUser = userRepository.save(user);

        auditService.logAction(
                userId,
                "PROFILE_UPDATED",
                "User",
                userId,
                "{\"name\":\"" + updatedUser.getName() + "\"}"
        );

        return getProfile(userId);
    }

    @Transactional
    public AddressDto addAddress(UUID userId, AddressRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (request.isDefault()) {
            // Unset previous defaults
            List<UserAddress> existingAddresses = addressRepository.findByUser_UserIdOrderByCreatedAtDesc(userId);
            for (UserAddress addr : existingAddresses) {
                if (addr.isDefault()) {
                    addr.setDefault(false);
                    addressRepository.save(addr);
                }
            }
        }

        UserAddress address = new UserAddress(
                UUID.randomUUID(),
                user,
                request.getLabel(),
                request.getAddressLine(),
                request.getCity(),
                request.getState(),
                request.getPostalCode(),
                request.getLatitude(),
                request.getLongitude(),
                request.isDefault()
        );

        UserAddress saved = addressRepository.save(address);

        auditService.logAction(
                userId,
                "ADDRESS_ADDED",
                "UserAddress",
                saved.getAddressId(),
                "{\"city\":\"" + saved.getCity() + "\"}"
        );

        return toAddressDto(saved);
    }

    @Transactional(readOnly = true)
    public List<AddressDto> getUserAddresses(UUID userId) {
        return addressRepository.findByUser_UserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toAddressDto)
                .collect(Collectors.toList());
    }

    private AddressDto toAddressDto(UserAddress address) {
        return new AddressDto(
                address.getAddressId(),
                address.getLabel(),
                address.getAddressLine(),
                address.getCity(),
                address.getState(),
                address.getPostalCode(),
                address.getLatitude(),
                address.getLongitude(),
                address.isDefault()
        );
    }
}
