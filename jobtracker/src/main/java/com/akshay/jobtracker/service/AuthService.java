package com.akshay.jobtracker.service;

import com.akshay.jobtracker.model.dto.request.LoginRequest;
import com.akshay.jobtracker.model.dto.request.RefreshTokenRequest;
import com.akshay.jobtracker.model.dto.request.RegisterRequest;
import com.akshay.jobtracker.model.dto.response.AuthResponse;
import com.akshay.jobtracker.model.entity.RefreshToken;
import com.akshay.jobtracker.model.entity.User;
import com.akshay.jobtracker.repository.RefreshTokenRepository;
import com.akshay.jobtracker.repository.UserRepository;
import com.akshay.jobtracker.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;

@Service
public class AuthService {
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final long refreshExpirationSeconds;

    public AuthService(UserRepository userRepository, RefreshTokenRepository refreshTokenRepository,
                       PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager,
                       JwtService jwtService,
                       @Value("${app.jwt.refresh-expiration-seconds:2592000}") long refreshExpirationSeconds) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.refreshExpirationSeconds = refreshExpirationSeconds;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at most 72 UTF-8 bytes");
        }
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(request.password()));
        User saved = userRepository.save(user);
        return issueTokens(saved);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim(), request.password()));
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        return issueTokens(user);
    }

    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        RefreshToken storedToken = refreshTokenRepository.findById(hashToken(request.refreshToken()))
                .orElseThrow(AuthService::invalidRefreshToken);
        Instant now = Instant.now();
        if (storedToken.getRevokedAt() != null || !storedToken.getExpiresAt().isAfter(now)) {
            throw invalidRefreshToken();
        }

        if (refreshTokenRepository.revokeIfActive(storedToken.getTokenHash(), now) != 1) {
            throw invalidRefreshToken();
        }
        return issueTokens(storedToken.getUser());
    }

    @Transactional
    public void logout(RefreshTokenRequest request) {
        RefreshToken storedToken = refreshTokenRepository.findById(hashToken(request.refreshToken()))
                .orElseThrow(AuthService::invalidRefreshToken);
        Instant now = Instant.now();
        if (storedToken.getRevokedAt() != null || !storedToken.getExpiresAt().isAfter(now)
                || refreshTokenRepository.revokeIfActive(storedToken.getTokenHash(), now) != 1) {
            throw invalidRefreshToken();
        }
    }

    private AuthResponse issueTokens(User user) {
        byte[] randomToken = new byte[32];
        SECURE_RANDOM.nextBytes(randomToken);
        String refreshToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomToken);
        Instant refreshExpiresAt = Instant.now().plusSeconds(refreshExpirationSeconds);

        RefreshToken storedToken = new RefreshToken();
        storedToken.setTokenHash(hashToken(refreshToken));
        storedToken.setUser(user);
        storedToken.setExpiresAt(refreshExpiresAt);
        storedToken.setCreatedAt(Instant.now());
        refreshTokenRepository.save(storedToken);

        return new AuthResponse(jwtService.generateToken(user), "Bearer", jwtService.expiresAt(),
                refreshToken, refreshExpiresAt, user.getId(), user.getEmail());
    }

    private String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8));
            return java.util.HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is not available", exception);
        }
    }

    private static ResponseStatusException invalidRefreshToken() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or expired refresh token");
    }
}
