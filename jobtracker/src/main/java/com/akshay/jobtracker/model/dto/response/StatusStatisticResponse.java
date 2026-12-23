package com.akshay.jobtracker.model.dto.response;

import com.akshay.jobtracker.model.enums.ApplicationStatus;

public record StatusStatisticResponse(ApplicationStatus status, long count) {
}
