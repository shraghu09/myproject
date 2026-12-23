package com.akshay.jobtracker.repository;

import com.akshay.jobtracker.model.entity.ApplicationStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApplicationStatusHistoryRepository extends JpaRepository<ApplicationStatusHistory, Long> {
    List<ApplicationStatusHistory> findAllByJobApplicationIdAndJobApplicationUserIdOrderByChangedAtDesc(
            Long applicationId, Long userId);
}
