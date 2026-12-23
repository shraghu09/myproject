package com.akshay.jobtracker.controller;

import com.akshay.jobtracker.model.dto.request.FollowUpRequest;
import com.akshay.jobtracker.model.dto.response.FollowUpResponse;
import com.akshay.jobtracker.security.UserPrincipal;
import com.akshay.jobtracker.service.FollowUpService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class FollowUpController {
    private final FollowUpService service;

    public FollowUpController(FollowUpService service) {
        this.service = service;
    }

    @PostMapping("/applications/{id}/follow-ups")
    @ResponseStatus(HttpStatus.CREATED)
    public FollowUpResponse create(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id,
                                   @Valid @RequestBody FollowUpRequest request) {
        return service.create(principal.id(), id, request);
    }

    @GetMapping("/follow-ups")
    public List<FollowUpResponse> findAll(@AuthenticationPrincipal UserPrincipal principal) {
        return service.findAll(principal.id());
    }

    @GetMapping("/follow-ups/upcoming")
    public List<FollowUpResponse> upcoming(@AuthenticationPrincipal UserPrincipal principal) {
        return service.upcoming(principal.id());
    }

    @GetMapping("/follow-ups/overdue")
    public List<FollowUpResponse> overdue(@AuthenticationPrincipal UserPrincipal principal) {
        return service.overdue(principal.id());
    }

    @PutMapping("/follow-ups/{id}")
    public FollowUpResponse update(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id,
                                   @Valid @RequestBody FollowUpRequest request) {
        return service.update(principal.id(), id, request);
    }

    @PatchMapping("/follow-ups/{id}/complete")
    public FollowUpResponse complete(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        return service.complete(principal.id(), id);
    }

    @DeleteMapping("/follow-ups/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        service.delete(principal.id(), id);
    }
}
