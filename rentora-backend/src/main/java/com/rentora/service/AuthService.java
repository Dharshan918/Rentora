package com.rentora.service;

import com.rentora.domain.RefreshToken;
import com.rentora.domain.User;
import com.rentora.dto.*;
import com.rentora.exception.DuplicateEmailException;
import com.rentora.exception.InvalidTokenException;
import com.rentora.repository.RefreshTokenRepository;
import com.rentora.repository.UserRepository;
import com.rentora.security.JwtTokenProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuditService auditService;

    public AuthService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider jwtTokenProvider,
            AuditService auditService) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.auditService = auditService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateEmailException("An account with email " + normalizedEmail + " already exists");
        }

        String assignedRoles = "ROLE_RENTER,ROLE_OWNER";
        if (request.getRole() != null) {
            String roleUpper = request.getRole().toUpperCase().trim();
            if (roleUpper.equals("ADMIN") || roleUpper.equals("ROLE_ADMIN")) {
                assignedRoles = "ROLE_ADMIN,ROLE_RENTER,ROLE_OWNER";
            } else if (roleUpper.equals("RENTER")) {
                assignedRoles = "ROLE_RENTER";
            } else if (roleUpper.equals("OWNER")) {
                assignedRoles = "ROLE_OWNER";
            }
        }

        User user = new User(
                UUID.randomUUID(),
                request.getName().trim(),
                normalizedEmail,
                passwordEncoder.encode(request.getPassword()),
                request.getPhone(),
                assignedRoles,
                "ACTIVE"
        );

        User savedUser = userRepository.save(user);

        auditService.logAction(
                savedUser.getUserId(),
                "USER_REGISTERED",
                "User",
                savedUser.getUserId(),
                "{\"email\":\"" + savedUser.getEmail() + "\",\"roles\":\"" + savedUser.getRoles() + "\"}"
        );

        return createAuthResponse(savedUser);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            throw new BadCredentialsException("Account is not active. Status: " + user.getAccountStatus());
        }

        auditService.logAction(
                user.getUserId(),
                "USER_LOGIN",
                "User",
                user.getUserId(),
                "{\"status\":\"SUCCESS\"}"
        );

        return createAuthResponse(user);
    }

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String rawToken = request.getRefreshToken();
        String tokenHash = hashToken(rawToken);

        RefreshToken refreshToken = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new InvalidTokenException("Invalid refresh token"));

        if (!refreshToken.isValid()) {
            throw new InvalidTokenException("Refresh token is expired or revoked");
        }

        // Token rotation: Revoke current refresh token
        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);

        User user = refreshToken.getUser();

        auditService.logAction(
                user.getUserId(),
                "TOKEN_ROTATED",
                "RefreshToken",
                refreshToken.getTokenId(),
                "{\"rotated\":true}"
        );

        return createAuthResponse(user);
    }

    private AuthResponse createAuthResponse(User user) {
        String accessToken = jwtTokenProvider.generateAccessToken(
                user.getUserId(),
                user.getEmail(),
                user.getRolesList()
        );

        // Generate rotating refresh token
        String rawRefreshToken = UUID.randomUUID().toString() + "-" + UUID.randomUUID();
        String tokenHash = hashToken(rawRefreshToken);
        Instant expiresAt = Instant.now().plusMillis(jwtTokenProvider.getRefreshExpirationMs());

        RefreshToken refreshToken = new RefreshToken(
                UUID.randomUUID(),
                user,
                tokenHash,
                expiresAt
        );
        refreshTokenRepository.save(refreshToken);

        UserSummaryDto userSummary = new UserSummaryDto(
                user.getUserId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRolesList(),
                user.getAccountStatus()
        );

        return new AuthResponse(
                accessToken,
                rawRefreshToken,
                jwtTokenProvider.getAccessExpirationMs() / 1000,
                userSummary
        );
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }
}
