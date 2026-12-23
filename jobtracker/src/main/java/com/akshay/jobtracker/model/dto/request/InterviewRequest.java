package com.akshay.jobtracker.model.dto.request;

import com.akshay.jobtracker.model.enums.InterviewType;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;

public record InterviewRequest(
        @NotNull @Positive Integer interviewRound,
        @NotNull InterviewType interviewType,
        @NotNull LocalDateTime interviewDateTime,
        @Size(max = 150) String interviewerName,
        @Size(max = 1000) String meetingLink,
        @Size(max = 5000) String notes,
        @Size(max = 5000) String feedback,
        @Size(max = 100) String outcome
) {
}
