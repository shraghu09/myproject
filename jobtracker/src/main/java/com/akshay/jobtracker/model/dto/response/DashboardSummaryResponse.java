package com.akshay.jobtracker.model.dto.response;

public record DashboardSummaryResponse(long totalApplications, long activeApplications,
                                       long offers, long upcomingInterviews, long pendingFollowUps) {
}
