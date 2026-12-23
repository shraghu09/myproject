package com.akshay.jobtracker.model.dto.response;

import com.akshay.jobtracker.model.enums.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record JobApplicationResponse(
        Long id,
        String companyName,
        String jobRole,
        String jobDescription,
        String location,
        String jobLink,
        BigDecimal salary,
        SalaryUnit salaryUnit,
        EmploymentType employmentType,
        WorkMode workMode,
        ApplicationSource applicationSource,
        ApplicationStatus status,
        LocalDate appliedDate,
        String notes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
