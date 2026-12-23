package com.akshay.jobtracker.service;

import com.akshay.jobtracker.model.dto.response.*;
import com.akshay.jobtracker.model.enums.ApplicationStatus;
import com.akshay.jobtracker.model.enums.FollowUpStatus;
import com.akshay.jobtracker.repository.FollowUpRepository;
import com.akshay.jobtracker.repository.InterviewCountRepository;
import com.akshay.jobtracker.repository.JobApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class DashboardService {
    private static final Set<ApplicationStatus> ACTIVE_STATUSES = Set.of(
            ApplicationStatus.SAVED, ApplicationStatus.APPLIED, ApplicationStatus.SCREENING,
            ApplicationStatus.ASSESSMENT, ApplicationStatus.INTERVIEW);

    private final JobApplicationRepository applicationRepository;
    private final InterviewCountRepository interviewRepository;
    private final FollowUpRepository followUpRepository;

    public DashboardService(JobApplicationRepository applicationRepository,
                            InterviewCountRepository interviewRepository,
                            FollowUpRepository followUpRepository) {
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.followUpRepository = followUpRepository;
    }

    public DashboardSummaryResponse summary(Long userId) {
        List<JobApplicationRepository.StatusCount> statuses = applicationRepository.countByStatusForUser(userId);
        long active = statuses.stream().filter(row -> ACTIVE_STATUSES.contains(row.getStatus()))
                .mapToLong(JobApplicationRepository.StatusCount::getCount).sum();
        long offers = statuses.stream().filter(row -> row.getStatus() == ApplicationStatus.OFFER)
                .mapToLong(JobApplicationRepository.StatusCount::getCount).sum();
        return new DashboardSummaryResponse(applicationRepository.countByUserId(userId), active, offers,
                interviewRepository.countUpcoming(userId, LocalDateTime.now()),
                followUpRepository.countByJobApplicationUserIdAndStatus(userId, FollowUpStatus.PENDING));
    }

    public List<StatusStatisticResponse> statusStatistics(Long userId) {
        return applicationRepository.countByStatusForUser(userId).stream()
                .map(row -> new StatusStatisticResponse(row.getStatus(), row.getCount())).toList();
    }

    public List<MonthlyStatisticResponse> monthlyStatistics(Long userId) {
        return applicationRepository.countByMonthForUser(userId).stream()
                .map(row -> new MonthlyStatisticResponse(row.getMonth(), row.getCount())).toList();
    }
}
