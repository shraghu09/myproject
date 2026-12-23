package com.akshay.jobtracker.repository;

import com.akshay.jobtracker.model.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, String> {
    @Modifying
    @Query("""
            update RefreshToken token
            set token.revokedAt = :now
            where token.tokenHash = :tokenHash
              and token.revokedAt is null
              and token.expiresAt > :now
            """)
    int revokeIfActive(@Param("tokenHash") String tokenHash, @Param("now") Instant now);
}
