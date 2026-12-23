package com.akshay.jobtracker.model.dto.response;

import com.akshay.jobtracker.model.enums.FollowUpStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record FollowUpResponse(
        Long id, Long applicationId, String companyName, LocalDate followUpDate,
        String description, FollowUpStatus status, LocalDateTime completedAt,
        LocalDateTime createdAt
) {
}
