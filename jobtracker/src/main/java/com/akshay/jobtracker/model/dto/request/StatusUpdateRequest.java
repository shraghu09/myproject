package com.akshay.jobtracker.model.dto.request;

import com.akshay.jobtracker.model.enums.ApplicationStatus;
import jakarta.validation.constraints.NotNull;

public record StatusUpdateRequest(@NotNull ApplicationStatus status) {
}
