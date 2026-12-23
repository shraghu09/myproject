CREATE TABLE users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email)
);

CREATE TABLE job_applications (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    company_name VARCHAR(100) NOT NULL,
    job_role VARCHAR(150) NOT NULL,
    job_description TEXT,
    location VARCHAR(100) NOT NULL,
    job_link VARCHAR(1000),
    salary DECIMAL(12, 2),
    salary_unit VARCHAR(20),
    employment_type VARCHAR(20),
    work_mode VARCHAR(20),
    application_source VARCHAR(30),
    status VARCHAR(20) NOT NULL,
    applied_date DATE,
    notes TEXT,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT pk_job_applications PRIMARY KEY (id),
    CONSTRAINT fk_job_applications_user FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE INDEX idx_application_user_applied_date ON job_applications (user_id, applied_date);
CREATE INDEX idx_application_user_status ON job_applications (user_id, status);

CREATE TABLE interviews (
    id BIGINT NOT NULL AUTO_INCREMENT,
    job_application_id BIGINT NOT NULL,
    interview_round INT NOT NULL,
    interview_type VARCHAR(20) NOT NULL,
    interview_date_time DATETIME(6) NOT NULL,
    interviewer_name VARCHAR(150),
    meeting_link VARCHAR(1000),
    notes TEXT,
    feedback TEXT,
    outcome VARCHAR(100),
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT pk_interviews PRIMARY KEY (id),
    CONSTRAINT fk_interviews_application FOREIGN KEY (job_application_id)
        REFERENCES job_applications (id) ON DELETE CASCADE
);

CREATE INDEX idx_interview_application_date ON interviews (job_application_id, interview_date_time);

CREATE TABLE follow_ups (
    id BIGINT NOT NULL AUTO_INCREMENT,
    job_application_id BIGINT NOT NULL,
    follow_up_date DATE NOT NULL,
    description VARCHAR(1000) NOT NULL,
    status VARCHAR(20) NOT NULL,
    completed_at DATETIME(6),
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT pk_follow_ups PRIMARY KEY (id),
    CONSTRAINT fk_follow_ups_application FOREIGN KEY (job_application_id)
        REFERENCES job_applications (id) ON DELETE CASCADE
);

CREATE INDEX idx_follow_up_date_status ON follow_ups (follow_up_date, status);

CREATE TABLE application_status_history (
    id BIGINT NOT NULL AUTO_INCREMENT,
    job_application_id BIGINT NOT NULL,
    previous_status VARCHAR(20),
    new_status VARCHAR(20) NOT NULL,
    changed_at DATETIME(6) NOT NULL,
    CONSTRAINT pk_application_status_history PRIMARY KEY (id),
    CONSTRAINT fk_status_history_application FOREIGN KEY (job_application_id)
        REFERENCES job_applications (id) ON DELETE CASCADE
);

CREATE INDEX idx_status_history_application_changed
    ON application_status_history (job_application_id, changed_at);
