package com.rentora.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public class UserProfileResponse {
    private UUID userId;
    private String name;
    private String email;
    private String phone;
    private List<String> roles;
    private String accountStatus;
    private Instant createdAt;
    private List<AddressDto> addresses;

    public UserProfileResponse() {
    }

    public UserProfileResponse(UUID userId, String name, String email, String phone, List<String> roles, String accountStatus, Instant createdAt, List<AddressDto> addresses) {
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.roles = roles;
        this.accountStatus = accountStatus;
        this.createdAt = createdAt;
        this.addresses = addresses;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public List<String> getRoles() {
        return roles;
    }

    public void setRoles(List<String> roles) {
        this.roles = roles;
    }

    public String getAccountStatus() {
        return accountStatus;
    }

    public void setAccountStatus(String accountStatus) {
        this.accountStatus = accountStatus;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public List<AddressDto> getAddresses() {
        return addresses;
    }

    public void setAddresses(List<AddressDto> addresses) {
        this.addresses = addresses;
    }
}
