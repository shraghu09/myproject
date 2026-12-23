package com.akshay.jobtracker.model.dto.request;

import com.akshay.jobtracker.model.enums.*;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record JobApplicationRequest(
        @NotBlank @Size(max = 100) String companyName,
        @NotBlank @Size(max = 150) String jobRole,
        @Size(max = 5000) String jobDescription,
        @NotBlank @Size(max = 100) String location,
        @Size(max = 1000) @Pattern(regexp = "^$|https?://.+", message = "must be a valid HTTP(S) URL") String jobLink,
        @DecimalMin(value = "0.0") @Digits(integer = 10, fraction = 2) BigDecimal salary,
        SalaryUnit salaryUnit,
        EmploymentType employmentType,
        WorkMode workMode,
        ApplicationSource applicationSource,
        ApplicationStatus status,
        LocalDate appliedDate,
        @Size(max = 5000) String notes
) {
}
