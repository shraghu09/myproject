package com.akshay.jobtracker.model.dto.response;

import com.akshay.jobtracker.model.enums.InterviewType;

import java.time.LocalDateTime;

public record InterviewResponse(
        Long id, Long applicationId, Integer interviewRound, InterviewType interviewType,
        LocalDateTime interviewDateTime, String interviewerName, String meetingLink,
        String notes, String feedback, String outcome, LocalDateTime createdAt
) {
}
