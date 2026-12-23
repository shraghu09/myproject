package com.akshay.jobtracker.repository;

import com.akshay.jobtracker.model.entity.JobApplication;
import com.akshay.jobtracker.model.entity.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class JobApplicationRepositoryTest {

    @Autowired
    private JobApplicationRepository repository;
    @Autowired
    private UserRepository userRepository;

    @Test
    void savesAndFindsJobApplication() {
        JobApplication application = new JobApplication();
        application.setCompanyName("Example Company");
        application.setJobRole("Backend Developer");
        application.setLocation("Remote");
        User user = new User();
        user.setFullName("Test User");
        user.setEmail("repository-test@example.com");
        user.setPassword("hashed-password");
        application.setUser(userRepository.save(user));

        JobApplication savedApplication = repository.save(application);
        Optional<JobApplication> result = repository.findById(savedApplication.getId());

        assertThat(savedApplication.getId()).isNotNull();
        assertThat(result).isPresent();
        assertThat(result.orElseThrow().getCompanyName()).isEqualTo("Example Company");
        assertThat(result.orElseThrow().getJobRole()).isEqualTo("Backend Developer");
    }
}
