
package com.akshay.jobtracker.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;
import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class JobTrackerApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void registrationAuthenticationAndApplicationOwnershipWorkEndToEnd() throws Exception {
        String suffix = UUID.randomUUID().toString();
        String ownerToken = register("owner-" + suffix + "@example.com");
        String otherToken = register("other-" + suffix + "@example.com");

        MvcResult created = mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applicationJson("Example Company")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.status").value("APPLIED"))
                .andReturn();

        String id = com.jayway.jsonpath.JsonPath.read(
                created.getResponse().getContentAsString(), "$.id").toString();

        mockMvc.perform(get("/api/v1/applications/" + id)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.companyName").value("Example Company"));

        mockMvc.perform(get("/api/v1/applications?search=backend&page=0&size=10")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));

        mockMvc.perform(patch("/api/v1/applications/" + id + "/status")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"INTERVIEW\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INTERVIEW"));

        mockMvc.perform(get("/api/v1/applications/" + id + "/status-history")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].previousStatus").value("APPLIED"))
                .andExpect(jsonPath("$[0].newStatus").value("INTERVIEW"));

        // Use a future interview date so the dashboard counts it as upcoming.
        String futureInterviewDateTime = LocalDate.now().plusDays(2) + "T10:00:00";

        mockMvc.perform(post("/api/v1/applications/" + id + "/interviews")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "interviewRound": 1,
                                  "interviewType": "TECHNICAL",
                                  "interviewDateTime": "%s",
                                  "interviewerName": "Hiring Manager"
                                }
                                """.formatted(futureInterviewDateTime)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.interviewRound").value(1));

        // Use a future follow-up date so the upcoming endpoint includes it.
        String futureDate = LocalDate.now().plusDays(2).toString();

        MvcResult followUp = mockMvc.perform(post("/api/v1/applications/" + id + "/follow-ups")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"followUpDate":"%s","description":"Ask about next steps"}
                                """.formatted(futureDate)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();

        String followUpId = com.jayway.jsonpath.JsonPath.read(
                followUp.getResponse().getContentAsString(), "$.id").toString();

        mockMvc.perform(get("/api/v1/follow-ups/upcoming")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        mockMvc.perform(patch("/api/v1/follow-ups/" + followUpId + "/complete")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        mockMvc.perform(get("/api/v1/dashboard/summary")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalApplications").value(1))
                .andExpect(jsonPath("$.upcomingInterviews").value(1))
                .andExpect(jsonPath("$.pendingFollowUps").value(0));

        mockMvc.perform(get("/api/v1/applications/" + id)
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/applications"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void rejectsInvalidApplicationAndLoginReturnsAccessToken() throws Exception {
        String email = "user-" + UUID.randomUUID() + "@example.com";
        String token = register(email);

        mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"companyName":" ","jobRole":"Engineer","location":"Remote"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.companyName").exists());

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"SecurePassword123!"}
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.refreshToken").isNotEmpty());
    }

    @Test
    void refreshRotatesTokenAndLogoutRevokesIt() throws Exception {
        String email = "refresh-" + UUID.randomUUID() + "@example.com";
        String refreshToken = registerAndGetRefreshToken(email);

        MvcResult refreshed = mockMvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken":"%s"}
                                """.formatted(refreshToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.refreshToken").isNotEmpty())
                .andExpect(jsonPath("$.refreshToken").value(
                        org.hamcrest.Matchers.not(refreshToken)))
                .andReturn();

        String rotatedToken = com.jayway.jsonpath.JsonPath.read(
                refreshed.getResponse().getContentAsString(), "$.refreshToken");

        mockMvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken":"%s"}
                                """.formatted(refreshToken)))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/v1/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken":"%s"}
                                """.formatted(rotatedToken)))
                .andExpect(status().isNoContent());

        mockMvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken":"%s"}
                                """.formatted(rotatedToken)))
                .andExpect(status().isUnauthorized());
    }

    private String register(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Test User","email":"%s","password":"SecurePassword123!"}
                                """.formatted(email)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.password").doesNotExist())
                .andReturn();

        return com.jayway.jsonpath.JsonPath.read(
                result.getResponse().getContentAsString(), "$.accessToken");
    }

    private String registerAndGetRefreshToken(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Test User","email":"%s","password":"SecurePassword123!"}
                                """.formatted(email)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.refreshToken").isNotEmpty())
                .andReturn();

        return com.jayway.jsonpath.JsonPath.read(
                result.getResponse().getContentAsString(), "$.refreshToken");
    }

    private String applicationJson(String company) {
        return """
                {
                  "companyName": "%s",
                  "jobRole": "Backend Developer",
                  "location": "Remote",
                  "appliedDate": "2026-12-10"
                }
                """.formatted(company);
    }
}
