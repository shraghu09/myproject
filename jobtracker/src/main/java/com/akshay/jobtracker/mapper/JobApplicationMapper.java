package com.akshay.jobtracker.mapper;

import com.akshay.jobtracker.model.dto.request.JobApplicationRequest;
import com.akshay.jobtracker.model.dto.response.JobApplicationResponse;
import com.akshay.jobtracker.model.entity.JobApplication;
import org.springframework.stereotype.Component;

@Component
public class JobApplicationMapper {

    public JobApplication toEntity(JobApplicationRequest request) {
        JobApplication application = new JobApplication();
        application.setCompanyName(request.companyName());
        application.setJobRole(request.jobRole());
        application.setJobDescription(request.jobDescription());
        application.setLocation(request.location());
        application.setJobLink(request.jobLink());
        application.setSalary(request.salary());
        application.setSalaryUnit(request.salaryUnit());
        application.setEmploymentType(request.employmentType());
        application.setWorkMode(request.workMode());
        application.setApplicationSource(request.applicationSource());
        application.setStatus(request.status());
        application.setAppliedDate(request.appliedDate());
        application.setNotes(request.notes());
        return application;
    }

    public JobApplicationResponse toResponse(JobApplication application) {
        return new JobApplicationResponse(
                application.getId(),
                application.getCompanyName(),
                application.getJobRole(),
                application.getJobDescription(),
                application.getLocation(),
                application.getJobLink(),
                application.getSalary(),
                application.getSalaryUnit(),
                application.getEmploymentType(),
                application.getWorkMode(),
                application.getApplicationSource(),
                application.getStatus(),
                application.getAppliedDate(),
                application.getNotes(),
                application.getCreatedAt(),
                application.getUpdatedAt()
        );
    }
}
