package com.akshay.jobtracker.controller;

import com.akshay.jobtracker.model.dto.request.JobApplicationRequest;
import com.akshay.jobtracker.model.dto.request.StatusUpdateRequest;
import com.akshay.jobtracker.model.dto.response.JobApplicationResponse;
import com.akshay.jobtracker.model.dto.response.PageResponse;
import com.akshay.jobtracker.model.dto.response.StatusHistoryResponse;
import com.akshay.jobtracker.model.enums.*;
import com.akshay.jobtracker.security.UserPrincipal;
import com.akshay.jobtracker.service.JobApplicationService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/applications")
public class JobApplicationController {
    private final JobApplicationService service;

    public JobApplicationController(JobApplicationService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobApplicationResponse create(@Valid @RequestBody JobApplicationRequest request,
                                         @org.springframework.security.core.annotation.AuthenticationPrincipal UserPrincipal principal) {
        return service.create(principal.id(), request);
    }

    @GetMapping
    public PageResponse<JobApplicationResponse> findAll(
            @org.springframework.security.core.annotation.AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) EmploymentType employmentType,
            @RequestParam(required = false) WorkMode workMode,
            @RequestParam(required = false) ApplicationSource source,
            @RequestParam(required = false) LocalDate fromDate,
            @RequestParam(required = false) LocalDate toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "appliedDate") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction) {
        return PageResponse.from(service.findAll(principal.id(), search, status, location,
                employmentType, workMode, source, fromDate, toDate, page, size, sortBy, direction));
    }

    @GetMapping("/{id}")
    public JobApplicationResponse findById(
            @org.springframework.security.core.annotation.AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return service.findById(principal.id(), id);
    }

    @PutMapping("/{id}")
    public JobApplicationResponse update(
            @org.springframework.security.core.annotation.AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id, @Valid @RequestBody JobApplicationRequest request) {
        return service.update(principal.id(), id, request);
    }

    @PatchMapping("/{id}/status")
    public JobApplicationResponse updateStatus(
            @org.springframework.security.core.annotation.AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        return service.updateStatus(principal.id(), id, request.status());
    }

    @GetMapping("/{id}/status-history")
    public List<StatusHistoryResponse> statusHistory(
            @org.springframework.security.core.annotation.AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return service.getStatusHistory(principal.id(), id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@org.springframework.security.core.annotation.AuthenticationPrincipal UserPrincipal principal,
                       @PathVariable Long id) {
        service.delete(principal.id(), id);
    }
}
