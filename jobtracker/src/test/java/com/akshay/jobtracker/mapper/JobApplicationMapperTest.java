package com.akshay.jobtracker.mapper;

import com.akshay.jobtracker.model.dto.request.JobApplicationRequest;
import com.akshay.jobtracker.model.dto.response.JobApplicationResponse;
import com.akshay.jobtracker.model.entity.JobApplication;
import com.akshay.jobtracker.model.enums.*;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class JobApplicationMapperTest {

    private final JobApplicationMapper mapper = new JobApplicationMapper();

    @Test
    void mapsRequestToEntityWithoutClientSuppliedId() {
        JobApplicationRequest request = new JobApplicationRequest(
                "Example Company",
                "Backend Developer",
                "A role description",
                "Remote",
                "https://example.com/jobs/123",
                new BigDecimal("125000.00"),
                SalaryUnit.ANNUAL,
                EmploymentType.FULL_TIME,
                WorkMode.REMOTE,
                ApplicationSource.LINKEDIN,
                ApplicationStatus.APPLIED,
                LocalDate.of(2026, 12, 10),
                "Follow up next week"
        );

        JobApplication entity = mapper.toEntity(request);

        assertThat(entity.getId()).isNull();
        assertThat(entity.getCompanyName()).isEqualTo(request.companyName());
        assertThat(entity.getJobRole()).isEqualTo(request.jobRole());
        assertThat(entity.getSalary()).isEqualByComparingTo(request.salary());
        assertThat(entity.getAppliedDate()).isEqualTo(request.appliedDate());
    }

    @Test
    void mapsEntityToResponse() {
        JobApplication entity = new JobApplication();
        entity.setId(7L);
        entity.setCompanyName("Example Company");
        entity.setJobRole("Backend Developer");
        entity.setLocation("Remote");
        entity.setSalary(new BigDecimal("125000.00"));
        entity.setStatus(ApplicationStatus.APPLIED);
        entity.setAppliedDate(LocalDate.of(2026, 12, 10));

        JobApplicationResponse response = mapper.toResponse(entity);

        assertThat(response.id()).isEqualTo(7L);
        assertThat(response.companyName()).isEqualTo("Example Company");
        assertThat(response.jobRole()).isEqualTo("Backend Developer");
        assertThat(response.salary()).isEqualByComparingTo("125000.00");
    }
}
