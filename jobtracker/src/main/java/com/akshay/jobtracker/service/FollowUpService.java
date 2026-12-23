package com.akshay.jobtracker.service;

import com.akshay.jobtracker.model.dto.request.FollowUpRequest;
import com.akshay.jobtracker.model.dto.response.FollowUpResponse;
import com.akshay.jobtracker.model.entity.FollowUp;
import com.akshay.jobtracker.model.enums.FollowUpStatus;
import com.akshay.jobtracker.repository.FollowUpRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class FollowUpService {
    private final FollowUpRepository followUpRepository;
    private final JobApplicationService applicationService;

    public FollowUpService(FollowUpRepository followUpRepository, JobApplicationService applicationService) {
        this.followUpRepository = followUpRepository;
        this.applicationService = applicationService;
    }

    @Transactional
    public FollowUpResponse create(Long userId, Long applicationId, FollowUpRequest request) {
        FollowUp followUp = new FollowUp();
        followUp.setJobApplication(applicationService.findOwned(userId, applicationId));
        followUp.setFollowUpDate(request.followUpDate());
        followUp.setDescription(request.description());
        return response(followUpRepository.save(followUp));
    }

    public List<FollowUpResponse> findAll(Long userId) {
        return followUpRepository.findAllByJobApplicationUserIdOrderByFollowUpDate(userId)
                .stream().map(this::response).toList();
    }

    public List<FollowUpResponse> upcoming(Long userId) {
        return followUpRepository.findAllByJobApplicationUserIdAndStatusAndFollowUpDateGreaterThanEqualOrderByFollowUpDate(
                        userId, FollowUpStatus.PENDING, LocalDate.now())
                .stream().map(this::response).toList();
    }

    public List<FollowUpResponse> overdue(Long userId) {
        return followUpRepository.findAllByJobApplicationUserIdAndStatusAndFollowUpDateBeforeOrderByFollowUpDate(
                        userId, FollowUpStatus.PENDING, LocalDate.now())
                .stream().map(this::response).toList();
    }

    @Transactional
    public FollowUpResponse update(Long userId, Long id, FollowUpRequest request) {
        FollowUp followUp = findOwned(userId, id);
        followUp.setFollowUpDate(request.followUpDate());
        followUp.setDescription(request.description());
        return response(followUpRepository.save(followUp));
    }

    @Transactional
    public FollowUpResponse complete(Long userId, Long id) {
        FollowUp followUp = findOwned(userId, id);
        if (followUp.getStatus() != FollowUpStatus.COMPLETED) {
            followUp.setStatus(FollowUpStatus.COMPLETED);
            followUp.setCompletedAt(LocalDateTime.now());
        }
        return response(followUpRepository.save(followUp));
    }

    @Transactional
    public void delete(Long userId, Long id) {
        followUpRepository.delete(findOwned(userId, id));
    }

    private FollowUp findOwned(Long userId, Long id) {
        return followUpRepository.findByIdAndJobApplicationUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Follow-up not found"));
    }

    private FollowUpResponse response(FollowUp item) {
        return new FollowUpResponse(item.getId(), item.getJobApplication().getId(),
                item.getJobApplication().getCompanyName(), item.getFollowUpDate(), item.getDescription(),
                item.getStatus(), item.getCompletedAt(), item.getCreatedAt());
    }
}
