package com.akshay.jobtracker.controller;

import com.akshay.jobtracker.model.dto.response.*;
import com.akshay.jobtracker.security.UserPrincipal;
import com.akshay.jobtracker.service.DashboardService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public DashboardSummaryResponse summary(@AuthenticationPrincipal UserPrincipal principal) {
        return dashboardService.summary(principal.id());
    }

    @GetMapping("/status-statistics")
    public List<StatusStatisticResponse> statusStatistics(@AuthenticationPrincipal UserPrincipal principal) {
        return dashboardService.statusStatistics(principal.id());
    }

    @GetMapping("/monthly-statistics")
    public List<MonthlyStatisticResponse> monthlyStatistics(@AuthenticationPrincipal UserPrincipal principal) {
        return dashboardService.monthlyStatistics(principal.id());
    }
}
