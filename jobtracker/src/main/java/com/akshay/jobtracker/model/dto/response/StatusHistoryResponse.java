package com.akshay.jobtracker.model.dto.response;

import com.akshay.jobtracker.model.enums.ApplicationStatus;

import java.time.LocalDateTime;

public record StatusHistoryResponse(Long id, ApplicationStatus previousStatus,
                                    ApplicationStatus newStatus, LocalDateTime changedAt) {
}
