package com.akshay.jobtracker.service;

import com.akshay.jobtracker.mapper.JobApplicationMapper;
import com.akshay.jobtracker.model.dto.request.JobApplicationRequest;
import com.akshay.jobtracker.model.dto.response.JobApplicationResponse;
import com.akshay.jobtracker.model.entity.JobApplication;
import com.akshay.jobtracker.model.entity.User;
import com.akshay.jobtracker.model.enums.ApplicationStatus;
import com.akshay.jobtracker.repository.ApplicationStatusHistoryRepository;
import com.akshay.jobtracker.repository.JobApplicationRepository;
import com.akshay.jobtracker.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobApplicationServiceTest {
    @Mock private JobApplicationRepository repository;
    @Mock private UserRepository userRepository;
    @Mock private ApplicationStatusHistoryRepository historyRepository;
    @Spy private JobApplicationMapper mapper = new JobApplicationMapper();
    @InjectMocks private JobApplicationService service;

    @Test
    void createAssignsTheAuthenticatedOwnerAndDefaultStatus() {
        User user = user(4L);
        when(userRepository.findById(4L)).thenReturn(Optional.of(user));
        when(repository.save(any(JobApplication.class))).thenAnswer(invocation -> {
            JobApplication saved = invocation.getArgument(0);
            assertThat(saved.getUser()).isSameAs(user);
            saved.setId(8L);
            return saved;
        });

        JobApplicationResponse response = service.create(4L, request(null));

        assertThat(response.id()).isEqualTo(8L);
        assertThat(response.status()).isEqualTo(ApplicationStatus.APPLIED);
    }

    @Test
    void findByIdReturnsOnlyAnApplicationOwnedByTheUser() {
        JobApplication application = new JobApplication();
        application.setId(8L);
        application.setCompanyName("Example");
        application.setJobRole("Engineer");
        application.setLocation("Remote");
        application.setStatus(ApplicationStatus.APPLIED);
        when(repository.findByIdAndUserId(8L, 4L)).thenReturn(Optional.of(application));

        assertThat(service.findById(4L, 8L).companyName()).isEqualTo("Example");
    }

    @Test
    void findByIdHidesApplicationsNotOwnedByTheUser() {
        when(repository.findByIdAndUserId(8L, 4L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.findById(4L, 8L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Job application not found");
    }

    @Test
    void statusChangeRecordsHistoryAndUpdatesApplication() {
        JobApplication application = new JobApplication();
        application.setId(8L);
        application.setStatus(ApplicationStatus.APPLIED);
        when(repository.findByIdAndUserId(8L, 4L)).thenReturn(Optional.of(application));
        when(repository.save(application)).thenReturn(application);

        JobApplicationResponse result = service.updateStatus(4L, 8L, ApplicationStatus.INTERVIEW);

        assertThat(result.status()).isEqualTo(ApplicationStatus.INTERVIEW);
        verify(historyRepository).save(argThat(history ->
                history.getPreviousStatus() == ApplicationStatus.APPLIED
                        && history.getNewStatus() == ApplicationStatus.INTERVIEW));
    }

    @Test
    void rejectsInvalidPaginationParameters() {
        assertThatThrownBy(() -> service.findAll(4L, null, null, null, null, null,
                null, null, null, 0, 101, "appliedDate", Sort.Direction.DESC))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("size must be between 1 and 100");
    }

    private User user(Long id) {
        User user = new User();
        user.setId(id);
        user.setEmail("owner@example.com");
        return user;
    }

    private JobApplicationRequest request(ApplicationStatus status) {
        return new JobApplicationRequest("Example", "Engineer", null, "Remote", null,
                null, null, null, null, null, status, null, null);
    }
}
