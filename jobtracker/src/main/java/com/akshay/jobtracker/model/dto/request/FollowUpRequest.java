package com.akshay.jobtracker.model.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record FollowUpRequest(
        @NotNull LocalDate followUpDate,
        @NotBlank @Size(max = 1000) String description
) {
}
