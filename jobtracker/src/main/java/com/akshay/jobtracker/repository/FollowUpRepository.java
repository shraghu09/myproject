package com.akshay.jobtracker.repository;

import com.akshay.jobtracker.model.entity.FollowUp;
import com.akshay.jobtracker.model.enums.FollowUpStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface FollowUpRepository extends JpaRepository<FollowUp, Long> {
    List<FollowUp> findAllByJobApplicationUserIdOrderByFollowUpDate(Long userId);
    List<FollowUp> findAllByJobApplicationUserIdAndStatusAndFollowUpDateGreaterThanEqualOrderByFollowUpDate(
            Long userId, FollowUpStatus status, LocalDate from);
    List<FollowUp> findAllByJobApplicationUserIdAndStatusAndFollowUpDateBeforeOrderByFollowUpDate(
            Long userId, FollowUpStatus status, LocalDate before);
    Optional<FollowUp> findByIdAndJobApplicationUserId(Long id, Long userId);
    long countByJobApplicationUserIdAndStatus(Long userId, FollowUpStatus status);
}
