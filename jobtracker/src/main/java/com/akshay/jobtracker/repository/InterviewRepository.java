package com.akshay.jobtracker.repository;

import com.akshay.jobtracker.model.entity.Interview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InterviewRepository extends JpaRepository<Interview, Long> {
    List<Interview> findAllByJobApplicationIdAndJobApplicationUserIdOrderByInterviewDateTime(Long applicationId, Long userId);
    Optional<Interview> findByIdAndJobApplicationUserId(Long id, Long userId);
}
