package com.akshay.jobtracker.controller;

import com.akshay.jobtracker.model.dto.request.InterviewRequest;
import com.akshay.jobtracker.model.dto.response.InterviewResponse;
import com.akshay.jobtracker.security.UserPrincipal;
import com.akshay.jobtracker.service.InterviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class InterviewController {
    private final InterviewService service;

    public InterviewController(InterviewService service) {
        this.service = service;
    }

    @PostMapping("/applications/{id}/interviews")
    @ResponseStatus(HttpStatus.CREATED)
    public InterviewResponse create(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id,
                                    @Valid @RequestBody InterviewRequest request) {
        return service.create(principal.id(), id, request);
    }

    @GetMapping("/applications/{id}/interviews")
    public List<InterviewResponse> findByApplication(@AuthenticationPrincipal UserPrincipal principal,
                                                      @PathVariable Long id) {
        return service.findByApplication(principal.id(), id);
    }

    @GetMapping("/interviews/{id}")
    public InterviewResponse findById(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        return service.findById(principal.id(), id);
    }

    @PutMapping("/interviews/{id}")
    public InterviewResponse update(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id,
                                    @Valid @RequestBody InterviewRequest request) {
        return service.update(principal.id(), id, request);
    }

    @DeleteMapping("/interviews/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        service.delete(principal.id(), id);
    }
}
