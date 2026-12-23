package com.akshay.jobtracker.repository;

import com.akshay.jobtracker.model.entity.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

public interface InterviewCountRepository extends JpaRepository<Interview, Long> {
    @Query("select count(i) from Interview i where i.jobApplication.user.id = :userId and i.interviewDateTime >= :from")
    long countUpcoming(@Param("userId") Long userId, @Param("from") LocalDateTime from);
}
