package com.resumepro.controller;

import com.resumepro.model.*;
import com.resumepro.service.GeminiSuggestionService;
import com.resumepro.service.ResumeScoringService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/resume")
@CrossOrigin(origins = "*")
public class ResumeAnalysisController {

    private final ResumeScoringService scoringService;
    private final GeminiSuggestionService geminiService;

    @Autowired
    public ResumeAnalysisController(ResumeScoringService scoringService, GeminiSuggestionService geminiService) {
        this.scoringService = scoringService;
        this.geminiService = geminiService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<AnalysisResponse> analyzeResume(
            @Valid @RequestBody ResumeData resumeData,
            BindingResult bindingResult
    ) {
        if (bindingResult.hasErrors()) {
            AnalysisResponse errorResponse = new AnalysisResponse();
            errorResponse.setSuccess(false);
            List<String> errors = new ArrayList<>();
            bindingResult.getAllErrors().forEach(e -> errors.add(e.getDefaultMessage()));
            errorResponse.setMessage("Validation failed: " + String.join(", ", errors));
            errorResponse.setMissingInformation(errors);
            return ResponseEntity.badRequest().body(errorResponse);
        }

        // Execute primary Java scoring algorithm (100-mark scale)
        AnalysisResponse analysis = scoringService.analyzeResume(resumeData);

        // Optionally augment with Gemini AI Suggestions if API key is present
        List<String> enhancedSuggestions = geminiService.generateAISuggestions(
                resumeData,
                analysis.getPersonalizedSuggestions()
        );
        analysis.setPersonalizedSuggestions(enhancedSuggestions);

        return ResponseEntity.ok(analysis);
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> status = new HashMap<>();
        status.put("status", "UP");
        status.put("service", "ResumePro Java Spring Boot Backend");
        status.put("version", "1.0.0");
        status.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(status);
    }

    @GetMapping("/sample")
    public ResponseEntity<ResumeData> getSampleFresherResume() {
        ResumeData sample = new ResumeData();
        
        sample.setPersonalInfo(new PersonalInfo(
                "Aarav Sharma",
                "aarav.sharma@example.com",
                "+91 9876543210",
                "Bengaluru, India",
                "https://linkedin.com/in/aaravsharma-dev",
                "https://github.com/aaravsharma-code",
                "Aspiring Full-Stack Software Engineer with strong problem-solving abilities, proficient in Java, Spring Boot, and modern web architectures. Seeking an entry-level software developer position."
        ));

        sample.setEducation(new Education(
                "National Institute of Technology (NIT)",
                "Bachelor of Technology (B.Tech)",
                "Computer Science and Engineering",
                "2025",
                "8.75 CGPA"
        ));

        Skills s = new Skills();
        s.setProgrammingLanguages(Arrays.asList("Java", "JavaScript", "TypeScript", "Python", "SQL"));
        s.setTechnicalSkills(Arrays.asList("Spring Boot", "REST APIs", "React", "PostgreSQL", "Data Structures & Algorithms", "Microservices"));
        s.setSoftSkills(Arrays.asList("Problem Solving", "Team Collaboration", "Agile Methodologies", "Critical Thinking"));
        s.setToolsAndTechnologies(Arrays.asList("Git & GitHub", "Docker", "Postman", "Maven", "VS Code", "IntelliJ IDEA"));
        sample.setSkills(s);

        List<Project> projects = new ArrayList<>();
        projects.add(new Project(
                "Cloud-Based Task Orchestrator",
                "Engineered a distributed task queue system handling 1,500+ simulated concurrent events with Spring Boot and PostgreSQL, cutting API latency by 32%.",
                Arrays.asList("Java 17", "Spring Boot", "PostgreSQL", "Docker", "Redis"),
                "https://github.com/aaravsharma-code/task-orchestrator"
        ));
        projects.add(new Project(
                "Real-Time E-Commerce Inventory Portal",
                "Built an interactive inventory dashboard utilizing React and Spring Data JPA. Designed normalized database schemas and implemented JWT authentication for 500+ registered mock users.",
                Arrays.asList("React", "Spring Boot", "Hibernate", "JWT", "TailwindCSS"),
                "https://github.com/aaravsharma-code/ecommerce-portal"
        ));
        projects.add(new Project(
                "AlgoVisualizer Interactive Learning Tool",
                "Developed a browser-based algorithmic visualizer illustrating Dijkstra's, BFS, DFS, and sorting algorithms for computer science students.",
                Arrays.asList("JavaScript", "HTML5 Canvas", "CSS3"),
                "https://aaravsharma.dev/algo-visualizer"
        ));
        sample.setProjects(projects);

        List<Certification> certs = new ArrayList<>();
        certs.add(new Certification("Oracle Certified Associate: Java SE Programmer", "Oracle", "2024"));
        certs.add(new Certification("AWS Certified Cloud Practitioner", "Amazon Web Services", "2024"));
        sample.setCertifications(certs);

        sample.setFresher(true);
        sample.setTargetRole("Software Development Engineer (SDE I)");

        return ResponseEntity.ok(sample);
    }
}
