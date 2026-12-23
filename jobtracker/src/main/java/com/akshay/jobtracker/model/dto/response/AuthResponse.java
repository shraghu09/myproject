package com.akshay.jobtracker.model.dto.response;

import java.time.Instant;

public record AuthResponse(String accessToken, String tokenType, Instant expiresAt,
                           String refreshToken, Instant refreshExpiresAt, Long userId, String email) {
}
