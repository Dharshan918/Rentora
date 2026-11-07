package com.rentora.service;

import com.rentora.domain.OtpRequest;
import com.rentora.domain.RefreshToken;
import com.rentora.domain.User;
import com.rentora.domain.UserIdentity;
import com.rentora.dto.*;
import com.rentora.exception.BadRequestException;
import com.rentora.repository.OtpRequestRepository;
import com.rentora.repository.RefreshTokenRepository;
import com.rentora.repository.UserIdentityRepository;
import com.rentora.repository.UserRepository;
import com.rentora.security.JwtTokenProvider;
import com.rentora.service.otp.OtpProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpAuthService {

    private final OtpRequestRepository otpRequestRepository;
    private final UserRepository userRepository;
    private final UserIdentityRepository userIdentityRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final OtpProvider otpProvider;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuditService auditService;

    // In-memory sliding window rate limits: IP -> timestamps
    private final Map<String, List<Instant>> ipRateLimits = new ConcurrentHashMap<>();
    private final SecureRandom secureRandom = new SecureRandom();

    public OtpAuthService(
            OtpRequestRepository otpRequestRepository,
            UserRepository userRepository,
            UserIdentityRepository userIdentityRepository,
            RefreshTokenRepository refreshTokenRepository,
            OtpProvider otpProvider,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider jwtTokenProvider,
            AuditService auditService
    ) {
        this.otpRequestRepository = otpRequestRepository;
        this.userRepository = userRepository;
        this.userIdentityRepository = userIdentityRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.otpProvider = otpProvider;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.auditService = auditService;
    }

    private String normalizePhone(String rawPhone) {
        if (rawPhone == null) return null;
        String digits = rawPhone.replaceAll("[^0-9]", "");
        if (digits.length() == 10) {
            return "+91" + digits;
        } else if (digits.length() == 12 && digits.startsWith("91")) {
            return "+" + digits;
        }
        return rawPhone.trim();
    }

    @Transactional
    public SendOtpResponse sendOtp(SendOtpRequest request, String clientIp) {
        String phone = normalizePhone(request.getPhone());
        Instant now = Instant.now();

        // 1. IP rate limiting (max 10 requests per 10 minutes per IP)
        if (clientIp != null) {
            ipRateLimits.compute(clientIp, (ip, timestamps) -> {
                if (timestamps == null) timestamps = new ArrayList<>();
                timestamps.removeIf(t -> t.isBefore(now.minus(10, ChronoUnit.MINUTES)));
                if (timestamps.size() >= 10) {
                    throw new BadRequestException("Too many OTP requests from your network. Please wait 10 minutes.");
                }
                timestamps.add(now);
                return timestamps;
            });
        }

        // 2. Phone rate limiting (max 5 requests per 10 minutes per phone)
        long recentCount = otpRequestRepository.countByPhoneAndCreatedAtAfter(phone, now.minus(10, ChronoUnit.MINUTES));
        if (recentCount >= 5) {
            throw new BadRequestException("Too many OTP attempts for this number. Please wait before requesting another.");
        }

        // 3. Resend cooldown check (60 seconds)
        Optional<OtpRequest> lastOtp = otpRequestRepository.findTopByPhoneAndPurposeOrderByCreatedAtDesc(phone, request.getPurpose());
        if (lastOtp.isPresent() && lastOtp.get().getResendAfter().isAfter(now)) {
            long remainingSeconds = ChronoUnit.SECONDS.between(now, lastOtp.get().getResendAfter());
            throw new BadRequestException("Please wait " + remainingSeconds + " seconds before requesting a new code.");
        }

        // 4. Generate 6-digit OTP code
        String rawOtp = String.format("%06d", secureRandom.nextInt(1_000_000));

        // 5. Hash OTP at rest (BCrypt)
        String otpHash = passwordEncoder.encode(rawOtp);

        OtpRequest otpRequest = new OtpRequest();
        otpRequest.setPhone(phone);
        otpRequest.setOtpHash(otpHash);
        otpRequest.setPurpose(request.getPurpose());
        otpRequest.setExpiresAt(now.plus(5, ChronoUnit.MINUTES));
        otpRequest.setResendAfter(now.plus(60, ChronoUnit.SECONDS));
        otpRequest.setAttempts(0);
        otpRequestRepository.save(otpRequest);

        // 6. Dispatch via OtpProvider (dev console or SMS adapter)
        otpProvider.sendOtp(phone, rawOtp, request.getPurpose());

        return new SendOtpResponse(
                phone,
                60,
                otpRequest.getExpiresAt(),
                "A 6-digit verification code has been dispatched to " + phone,
                rawOtp
        );
    }

    @Transactional
    public AuthResponse verifyOtp(VerifyOtpRequest request) {
        String phone = normalizePhone(request.getPhone());
        Instant now = Instant.now();

        OtpRequest otpRequest = otpRequestRepository
                .findTopByPhoneAndPurposeOrderByCreatedAtDesc(phone, "LOGIN")
                .orElseThrow(() -> new BadRequestException("No active OTP request found for this phone number"));

        if (otpRequest.getExpiresAt().isBefore(now)) {
            throw new BadRequestException("This verification code has expired. Please request a new code.");
        }

        if (otpRequest.getAttempts() >= 3) {
            throw new BadRequestException("Maximum attempts exceeded. Please request a new code.");
        }

        otpRequest.setAttempts(otpRequest.getAttempts() + 1);
        otpRequestRepository.save(otpRequest);

        if (!passwordEncoder.matches(request.getOtp(), otpRequest.getOtpHash())) {
            throw new BadRequestException("Invalid verification code. " + (3 - otpRequest.getAttempts()) + " attempt(s) remaining.");
        }

        // Find or create user
        User user = userRepository.findByPhone(phone).orElseGet(() -> {
            String defaultName = request.getFullName();
            if (defaultName == null || defaultName.trim().isEmpty()) {
                defaultName = "User " + phone.substring(Math.max(0, phone.length() - 4));
            }

            String autoEmail = phone.replace("+", "") + "@phone.rentora.local";
            String disabledPassword = passwordEncoder.encode(UUID.randomUUID().toString());

            User newUser = new User(
                    UUID.randomUUID(),
                    defaultName,
                    autoEmail,
                    disabledPassword,
                    phone,
                    "ROLE_RENTER,ROLE_OWNER",
                    "ACTIVE"
            );
            return userRepository.save(newUser);
        });

        // Register or update phone identity
        Optional<UserIdentity> existingIdentity = userIdentityRepository.findByProviderAndProviderSubject("PHONE_OTP", phone);
        if (existingIdentity.isEmpty()) {
            UserIdentity identity = new UserIdentity();
            identity.setUser(user);
            identity.setProvider("PHONE_OTP");
            identity.setProviderSubject(phone);
            identity.setVerifiedAt(now);
            userIdentityRepository.save(identity);
        }

        auditService.logAction(
                user.getUserId(),
                "AUTH_OTP_VERIFIED",
                "User",
                user.getUserId(),
                "{\"phone\":\"" + phone + "\"}"
        );

        return createAuthResponse(user);
    }

    @Transactional
    public AuthResponse googleLogin(GoogleAuthRequest request) {
        String email = request.getEmail();
        String name = request.getName();
        Instant now = Instant.now();

        if (email == null || email.trim().isEmpty()) {
            email = "user-" + UUID.randomUUID().toString().substring(0, 8) + "@google.rentora.local";
        }
        email = email.toLowerCase().trim();

        if (name == null || name.trim().isEmpty()) {
            name = "Google User";
        }

        final String finalEmail = email;
        final String finalName = name;

        User user = userRepository.findByEmailIgnoreCase(finalEmail).orElseGet(() -> {
            String disabledPassword = passwordEncoder.encode(UUID.randomUUID().toString());
            User newUser = new User(
                    UUID.randomUUID(),
                    finalName,
                    finalEmail,
                    disabledPassword,
                    null,
                    "ROLE_RENTER,ROLE_OWNER",
                    "ACTIVE"
            );
            return userRepository.save(newUser);
        });

        Optional<UserIdentity> existingIdentity = userIdentityRepository.findByProviderAndProviderSubject("GOOGLE", finalEmail);
        if (existingIdentity.isEmpty()) {
            UserIdentity identity = new UserIdentity();
            identity.setUser(user);
            identity.setProvider("GOOGLE");
            identity.setProviderSubject(finalEmail);
            identity.setVerifiedAt(now);
            userIdentityRepository.save(identity);
        }

        auditService.logAction(
                user.getUserId(),
                "AUTH_GOOGLE_LOGIN",
                "User",
                user.getUserId(),
                "{\"email\":\"" + finalEmail + "\"}"
        );

        return createAuthResponse(user);
    }

    private AuthResponse createAuthResponse(User user) {
        String accessToken = jwtTokenProvider.generateAccessToken(
                user.getUserId(),
                user.getEmail(),
                user.getRolesList()
        );

        String rawRefreshToken = UUID.randomUUID() + "-" + UUID.randomUUID();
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
