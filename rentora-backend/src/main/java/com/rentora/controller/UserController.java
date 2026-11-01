package com.rentora.controller;

import com.rentora.dto.AddressDto;
import com.rentora.dto.AddressRequest;
import com.rentora.dto.UpdateProfileRequest;
import com.rentora.dto.UserProfileResponse;
import com.rentora.security.UserPrincipal;
import com.rentora.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@Tag(name = "User Profile", description = "Endpoints for managing user profile and addresses")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user's profile and saved addresses")
    public ResponseEntity<UserProfileResponse> getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        UserProfileResponse response = userService.getProfile(principal.getUserId());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/me")
    @Operation(summary = "Update current user's profile information")
    public ResponseEntity<UserProfileResponse> updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest request) {
        UserProfileResponse response = userService.updateProfile(principal.getUserId(), request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/me/addresses")
    @Operation(summary = "Add a new address to current user's account")
    public ResponseEntity<AddressDto> addAddress(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AddressRequest request) {
        AddressDto response = userService.addAddress(principal.getUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/me/addresses")
    @Operation(summary = "List all saved addresses for current user")
    public ResponseEntity<List<AddressDto>> getAddresses(@AuthenticationPrincipal UserPrincipal principal) {
        List<AddressDto> response = userService.getUserAddresses(principal.getUserId());
        return ResponseEntity.ok(response);
    }
}
