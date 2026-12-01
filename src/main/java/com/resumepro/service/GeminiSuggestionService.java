package com.resumepro.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumepro.model.ResumeData;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

@Service
public class GeminiSuggestionService {

    private static final Logger log = LoggerFactory.getLogger(GeminiSuggestionService.java);
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    @Value("${gemini.api.model:gemini-3.8-flash}")
    private String geminiModel;

    public List<String> generateAISuggestions(ResumeData data, List<String> fallbackSuggestions) {
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
            log.info("Gemini API key is not configured. Serving high-fidelity expert rule-based suggestions.");
            return fallbackSuggestions;
        }

        try {
            String prompt = buildPrompt(data);
            String requestBody = objectMapper.writeValueAsString(Map.of(
                    "contents", List.of(Map.of(
                            "parts", List.of(Map.of("text", prompt))
                    ))
            ));

            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel + ":generateContent?key=" + geminiApiKey;

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .header("User-Agent", "aistudio-build")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .timeout(Duration.ofSeconds(15))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                JsonNode root = objectMapper.readTree(response.body());
                JsonNode candidateText = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
                if (!candidateText.isMissingNode()) {
                    String text = candidateText.asText();
                    List<String> aiLines = parseBulletPoints(text);
                    if (!aiLines.isEmpty()) {
                        return aiLines;
                    }
                }
            } else {
                log.warn("Gemini API returned status code: {} - {}", response.statusCode(), response.body());
            }
        } catch (Exception e) {
            log.error("Failed to call Gemini API, falling back to rule-based suggestions: {}", e.getMessage());
        }

        return fallbackSuggestions;
    }

    private String buildPrompt(ResumeData d) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an elite technical recruiter and resume ATS optimization specialist. ");
        sb.append("Review this candidate's profile and provide 5 concise, highly actionable bullet point recommendations ");
        sb.append("to make their resume get 3x more interview callbacks. Focus on action verbs, quantifiable metrics, and tech stack clarity.\n\n");

        if (d.getPersonalInfo() != null) {
            sb.append("Candidate: ").append(d.getPersonalInfo().getFullName()).append("\n");
        }
        if (d.getEducation() != null) {
            sb.append("Education: ").append(d.getEducation().getDegree()).append(" in ").append(d.getEducation().getBranch())
              .append(", CGPA/Score: ").append(d.getEducation().getScore()).append("\n");
        }
        if (d.getSkills() != null) {
            sb.append("Languages: ").append(d.getSkills().getProgrammingLanguages()).append("\n");
            sb.append("Tech Skills: ").append(d.getSkills().getTechnicalSkills()).append("\n");
        }
        if (d.getProjects() != null && !d.getProjects().isEmpty()) {
            sb.append("Projects:\n");
            for (var p : d.getProjects()) {
                sb.append("- ").append(p.getTitle()).append(": ").append(p.getDescription()).append("\n");
            }
        }
        sb.append("\nReturn ONLY 5 bullet points starting with '-' or a bullet symbol. Do not include markdown headers or extra chatter.");
        return sb.toString();
    }

    private List<String> parseBulletPoints(String text) {
        List<String> result = new ArrayList<>();
        String[] lines = text.split("\n");
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.startsWith("-") || trimmed.startsWith("*") || trimmed.matches("^\\d+\\..*")) {
                String clean = trimmed.replaceFirst("^[-*\\d.]+\\s*", "").trim();
                if (!clean.isEmpty()) {
                    result.add(clean);
                }
            }
        }
        return result.isEmpty() ? List.of(text.trim()) : result;
    }
}
