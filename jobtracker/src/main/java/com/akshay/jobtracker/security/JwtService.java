package com.akshay.jobtracker.security;

import com.akshay.jobtracker.model.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey signingKey;
    private final long expirationSeconds;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-seconds:900}") long expirationSeconds) {

        if (secret == null || secret.isBlank()) {
            throw new IllegalArgumentException(
                    "JWT secret is missing. Check JWT_SECRET configuration.");
        }

        try {
            byte[] decodedKey = Decoders.BASE64.decode(secret.trim());

            if (decodedKey.length < 32) {
                throw new IllegalArgumentException(
                        "JWT secret must contain at least 32 decoded bytes for HS256.");
            }

            this.signingKey = Keys.hmacShaKeyFor(decodedKey);

        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException(
                    "Invalid JWT secret. Provide a valid Base64-encoded key of at least 32 bytes.",
                    exception);
        }

        if (expirationSeconds <= 0) {
            throw new IllegalArgumentException(
                    "JWT expiration seconds must be greater than zero.");
        }

        this.expirationSeconds = expirationSeconds;
    }

    public String generateToken(User user) {

        Instant now = Instant.now();

        return Jwts.builder()
                .subject(user.getEmail())
                .claim("uid", user.getId())
                .claim("role", user.getRole().name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusSeconds(expirationSeconds)))
                .signWith(signingKey)
                .compact();
    }

    public Claims parse(String token) {

        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public Instant expiresAt() {

        return Instant.now().plusSeconds(expirationSeconds);
    }
}
