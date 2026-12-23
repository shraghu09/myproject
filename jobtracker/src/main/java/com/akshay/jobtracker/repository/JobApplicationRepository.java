package com.akshay.jobtracker.repository;

import com.akshay.jobtracker.model.entity.JobApplication;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import java.util.List;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long>, JpaSpecificationExecutor<JobApplication> {
    Optional<JobApplication> findByIdAndUserId(Long id, Long userId);

    long countByUserId(Long userId);

    @Query("select a.status as status, count(a) as count from JobApplication a where a.user.id = :userId group by a.status")
    List<StatusCount> countByStatusForUser(@Param("userId") Long userId);

    @Query(value = "select date_format(applied_date, '%Y-%m') as month, count(*) as count " +
            "from job_applications where user_id = :userId and applied_date is not null " +
            "group by date_format(applied_date, '%Y-%m') order by month", nativeQuery = true)
    List<MonthlyCount> countByMonthForUser(@Param("userId") Long userId);

    interface StatusCount {
        com.akshay.jobtracker.model.enums.ApplicationStatus getStatus();
        long getCount();
    }

    interface MonthlyCount {
        String getMonth();
        long getCount();
    }
}
