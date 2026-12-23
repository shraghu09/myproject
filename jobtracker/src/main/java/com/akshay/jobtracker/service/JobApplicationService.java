package com.akshay.jobtracker.service;

import com.akshay.jobtracker.mapper.JobApplicationMapper;
import com.akshay.jobtracker.model.dto.request.JobApplicationRequest;
import com.akshay.jobtracker.model.dto.response.JobApplicationResponse;
import com.akshay.jobtracker.model.dto.response.StatusHistoryResponse;
import com.akshay.jobtracker.model.entity.ApplicationStatusHistory;
import com.akshay.jobtracker.model.entity.JobApplication;
import com.akshay.jobtracker.model.entity.User;
import com.akshay.jobtracker.model.enums.*;
import com.akshay.jobtracker.repository.ApplicationStatusHistoryRepository;
import com.akshay.jobtracker.repository.JobApplicationRepository;
import com.akshay.jobtracker.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class JobApplicationService {
    private final JobApplicationRepository repository;
    private final UserRepository userRepository;
    private final ApplicationStatusHistoryRepository historyRepository;
    private final JobApplicationMapper mapper;

    public JobApplicationService(JobApplicationRepository repository, UserRepository userRepository,
                                 ApplicationStatusHistoryRepository historyRepository, JobApplicationMapper mapper) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.historyRepository = historyRepository;
        this.mapper = mapper;
    }

    @Transactional
    public JobApplicationResponse create(Long userId, JobApplicationRequest request) {
        JobApplication application = mapper.toEntity(request);
        application.setUser(findUser(userId));
        if (application.getStatus() == null) {
            application.setStatus(ApplicationStatus.APPLIED);
        }
        return mapper.toResponse(repository.save(application));
    }

    public Page<JobApplicationResponse> findAll(Long userId, String search, ApplicationStatus status,
                                                 String location, EmploymentType employmentType, WorkMode workMode,
                                                 ApplicationSource source, LocalDate fromDate, LocalDate toDate,
                                                 int page, int size, String sortBy, Sort.Direction direction) {
        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "fromDate must not be after toDate");
        }
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "page must be non-negative and size must be between 1 and 100");
        }
        String sortProperty = switch (sortBy == null ? "appliedDate" : sortBy) {
            case "appliedDate", "salary", "createdAt", "companyName" -> sortBy == null ? "appliedDate" : sortBy;
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported sortBy field");
        };
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction == null ? Sort.Direction.DESC : direction, sortProperty));
        Specification<JobApplication> specification = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(criteriaBuilder.equal(root.get("user").get("id"), userId));
            if (search != null && !search.isBlank()) {
                String term = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("companyName")), term),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("jobRole")), term)));
            }
            if (status != null) predicates.add(criteriaBuilder.equal(root.get("status"), status));
            if (location != null && !location.isBlank()) predicates.add(criteriaBuilder.like(
                    criteriaBuilder.lower(root.get("location")), "%" + location.trim().toLowerCase(Locale.ROOT) + "%"));
            if (employmentType != null) predicates.add(criteriaBuilder.equal(root.get("employmentType"), employmentType));
            if (workMode != null) predicates.add(criteriaBuilder.equal(root.get("workMode"), workMode));
            if (source != null) predicates.add(criteriaBuilder.equal(root.get("applicationSource"), source));
            if (fromDate != null) predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("appliedDate"), fromDate));
            if (toDate != null) predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("appliedDate"), toDate));
            return criteriaBuilder.and(predicates.toArray(Predicate[]::new));
        };
        return repository.findAll(specification, pageable).map(mapper::toResponse);
    }

    public JobApplicationResponse findById(Long userId, Long id) {
        return mapper.toResponse(findOwned(userId, id));
    }

    @Transactional
    public JobApplicationResponse update(Long userId, Long id, JobApplicationRequest request) {
        JobApplication application = findOwned(userId, id);
        JobApplication updated = mapper.toEntity(request);
        application.setCompanyName(updated.getCompanyName());
        application.setJobRole(updated.getJobRole());
        application.setJobDescription(updated.getJobDescription());
        application.setLocation(updated.getLocation());
        application.setJobLink(updated.getJobLink());
        application.setSalary(updated.getSalary());
        application.setSalaryUnit(updated.getSalaryUnit());
        application.setEmploymentType(updated.getEmploymentType());
        application.setWorkMode(updated.getWorkMode());
        application.setApplicationSource(updated.getApplicationSource());
        if (updated.getStatus() != null && application.getStatus() != updated.getStatus()) {
            recordStatusChange(application, updated.getStatus());
        }
        application.setAppliedDate(updated.getAppliedDate());
        application.setNotes(updated.getNotes());
        return mapper.toResponse(repository.save(application));
    }

    @Transactional
    public JobApplicationResponse updateStatus(Long userId, Long id, ApplicationStatus newStatus) {
        JobApplication application = findOwned(userId, id);
        if (application.getStatus() != newStatus) {
            recordStatusChange(application, newStatus);
        }
        return mapper.toResponse(repository.save(application));
    }

    public List<StatusHistoryResponse> getStatusHistory(Long userId, Long id) {
        findOwned(userId, id);
        return historyRepository.findAllByJobApplicationIdAndJobApplicationUserIdOrderByChangedAtDesc(id, userId)
                .stream()
                .map(item -> new StatusHistoryResponse(item.getId(), item.getPreviousStatus(),
                        item.getNewStatus(), item.getChangedAt()))
                .toList();
    }

    @Transactional
    public void delete(Long userId, Long id) {
        repository.delete(findOwned(userId, id));
    }

    public JobApplication findOwned(Long userId, Long id) {
        return repository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job application not found"));
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user no longer exists"));
    }

    private void recordStatusChange(JobApplication application, ApplicationStatus newStatus) {
        ApplicationStatusHistory history = new ApplicationStatusHistory();
        history.setJobApplication(application);
        history.setPreviousStatus(application.getStatus());
        history.setNewStatus(newStatus);
        historyRepository.save(history);
        application.setStatus(newStatus);
    }
}
