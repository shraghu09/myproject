package com.akshay.jobtracker.service;

import com.akshay.jobtracker.model.dto.request.InterviewRequest;
import com.akshay.jobtracker.model.dto.response.InterviewResponse;
import com.akshay.jobtracker.model.entity.Interview;
import com.akshay.jobtracker.repository.InterviewRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class InterviewService {
    private final InterviewRepository interviewRepository;
    private final JobApplicationService applicationService;

    public InterviewService(InterviewRepository interviewRepository, JobApplicationService applicationService) {
        this.interviewRepository = interviewRepository;
        this.applicationService = applicationService;
    }

    @Transactional
    public InterviewResponse create(Long userId, Long applicationId, InterviewRequest request) {
        Interview interview = new Interview();
        interview.setJobApplication(applicationService.findOwned(userId, applicationId));
        apply(interview, request);
        return response(interviewRepository.save(interview));
    }

    public List<InterviewResponse> findByApplication(Long userId, Long applicationId) {
        applicationService.findOwned(userId, applicationId);
        return interviewRepository.findAllByJobApplicationIdAndJobApplicationUserIdOrderByInterviewDateTime(
                        applicationId, userId).stream().map(this::response).toList();
    }

    public InterviewResponse findById(Long userId, Long id) {
        return response(findOwned(userId, id));
    }

    @Transactional
    public InterviewResponse update(Long userId, Long id, InterviewRequest request) {
        Interview interview = findOwned(userId, id);
        apply(interview, request);
        return response(interviewRepository.save(interview));
    }

    @Transactional
    public void delete(Long userId, Long id) {
        interviewRepository.delete(findOwned(userId, id));
    }

    private Interview findOwned(Long userId, Long id) {
        return interviewRepository.findByIdAndJobApplicationUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Interview not found"));
    }

    private void apply(Interview interview, InterviewRequest request) {
        interview.setInterviewRound(request.interviewRound());
        interview.setInterviewType(request.interviewType());
        interview.setInterviewDateTime(request.interviewDateTime());
        interview.setInterviewerName(request.interviewerName());
        interview.setMeetingLink(request.meetingLink());
        interview.setNotes(request.notes());
        interview.setFeedback(request.feedback());
        interview.setOutcome(request.outcome());
    }

    private InterviewResponse response(Interview interview) {
        return new InterviewResponse(interview.getId(), interview.getJobApplication().getId(),
                interview.getInterviewRound(), interview.getInterviewType(), interview.getInterviewDateTime(),
                interview.getInterviewerName(), interview.getMeetingLink(), interview.getNotes(),
                interview.getFeedback(), interview.getOutcome(), interview.getCreatedAt());
    }
}
