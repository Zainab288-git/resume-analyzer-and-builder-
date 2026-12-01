import JSZip from 'jszip';

export async function downloadSpringBootProjectZip(): Promise<void> {
  const zip = new JSZip();

  // 1. pom.xml
  zip.file('pom.xml', `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
	xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
	<modelVersion>4.0.0</modelVersion>
	<parent>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-parent</artifactId>
		<version>3.2.3</version>
		<relativePath/>
	</parent>
	<groupId>com.resumepro</groupId>
	<artifactId>resumepro-backend</artifactId>
	<version>1.0.0</version>
	<name>ResumePro</name>
	<description>AI-Powered Resume Analyzer and Builder built with Java Spring Boot</description>
	<properties>
		<java.version>17</java.version>
		<project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
	</properties>
	<dependencies>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-web</artifactId>
		</dependency>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-validation</artifactId>
		</dependency>
		<dependency>
			<groupId>com.fasterxml.jackson.core</groupId>
			<artifactId>jackson-databind</artifactId>
		</dependency>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-devtools</artifactId>
			<scope>runtime</scope>
			<optional>true</optional>
		</dependency>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-test</artifactId>
			<scope>test</scope>
		</dependency>
	</dependencies>
	<build>
		<plugins>
			<plugin>
				<groupId>org.springframework.boot</groupId>
				<artifactId>spring-boot-maven-plugin</artifactId>
			</plugin>
		</plugins>
	</build>
</project>
`);

  // 2. run-windows.bat
  zip.file('run-windows.bat', `@echo off
TITLE ResumePro - AI Resume Analyzer (Spring Boot)
COLOR 0B
echo =================================================================
echo   ResumePro - AI-Powered Resume Analyzer ^& Builder
echo   Backend: Java Spring Boot 3.2  ^|  Target: Windows 10/11
echo =================================================================
echo.
echo [1/3] Checking Java installation...
java -version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    COLOR 0C
    echo [ERROR] Java is not detected in your PATH!
    echo Please install Java JDK 17 or newer from:
    echo https://adoptium.net/temurin/releases/
    pause
    exit /b 1
)
echo [OK] Java detected successfully!
echo.
echo [2/3] Checking Apache Maven...
call mvn -v >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Maven is not found in PATH.
    echo Please install Maven from: https://maven.apache.org/download.cgi
    pause
) else (
    echo [OK] Apache Maven detected!
)
echo.
echo [3/3] Compiling and starting ResumePro Spring Boot server...
echo Server will be hosted at: http://localhost:8080
echo.
start "" /b cmd /c "timeout /t 6 /nobreak >nul & start http://localhost:8080"
call mvn spring-boot:run
pause
`);

  // 3. README.md
  zip.file('README.md', `# ResumePro - Java Spring Boot AI Resume Analyzer
Run locally on Windows:
1. Ensure Java JDK 17+ and Maven are installed.
2. Double-click \`run-windows.bat\` or run \`mvn spring-boot:run\`.
3. Open http://localhost:8080 in your browser!
`);

  // 4. application.properties
  zip.file('src/main/resources/application.properties', `server.port=8080
spring.application.name=ResumePro
spring.web.resources.static-locations=classpath:/static/
gemini.api.key=\${GEMINI_API_KEY:}
gemini.api.model=gemini-3.8-flash
logging.level.com.resumepro=DEBUG
`);

  // 5. Java classes
  zip.file('src/main/java/com/resumepro/ResumeProApplication.java', `package com.resumepro;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ResumeProApplication {
    public static void main(String[] args) {
        System.out.println("🚀 Starting ResumePro Spring Boot Backend on http://localhost:8080");
        SpringApplication.run(ResumeProApplication.class, args);
    }
}
`);

  zip.file('src/main/java/com/resumepro/model/PersonalInfo.java', `package com.resumepro.model;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

public class PersonalInfo implements Serializable {
    @NotBlank(message = "Full name is required")
    private String fullName;
    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    private String email;
    @NotBlank(message = "Phone number is required")
    private String phone;
    @NotBlank(message = "City is required")
    private String city;
    private String linkedInUrl;
    private String gitHubUrl;
    private String summary;

    public PersonalInfo() {}
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getLinkedInUrl() { return linkedInUrl; }
    public void setLinkedInUrl(String linkedInUrl) { this.linkedInUrl = linkedInUrl; }
    public String getGitHubUrl() { return gitHubUrl; }
    public void setGitHubUrl(String gitHubUrl) { this.gitHubUrl = gitHubUrl; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
}
`);

  zip.file('src/main/java/com/resumepro/model/Education.java', `package com.resumepro.model;

import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

public class Education implements Serializable {
    @NotBlank(message = "College name is required")
    private String collegeName;
    @NotBlank(message = "Degree is required")
    private String degree;
    @NotBlank(message = "Branch is required")
    private String branch;
    @NotBlank(message = "Graduation year is required")
    private String graduationYear;
    @NotBlank(message = "Score / CGPA is required")
    private String score;

    public Education() {}
    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }
    public String getDegree() { return degree; }
    public void setDegree(String degree) { this.degree = degree; }
    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }
    public String getGraduationYear() { return graduationYear; }
    public void setGraduationYear(String graduationYear) { this.graduationYear = graduationYear; }
    public String getScore() { return score; }
    public void setScore(String score) { this.score = score; }
}
`);

  zip.file('src/main/java/com/resumepro/model/Skills.java', `package com.resumepro.model;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class Skills implements Serializable {
    private List<String> programmingLanguages = new ArrayList<>();
    private List<String> technicalSkills = new ArrayList<>();
    private List<String> softSkills = new ArrayList<>();
    private List<String> toolsAndTechnologies = new ArrayList<>();

    public Skills() {}
    public List<String> getProgrammingLanguages() { return programmingLanguages; }
    public void setProgrammingLanguages(List<String> programmingLanguages) { this.programmingLanguages = programmingLanguages; }
    public List<String> getTechnicalSkills() { return technicalSkills; }
    public void setTechnicalSkills(List<String> technicalSkills) { this.technicalSkills = technicalSkills; }
    public List<String> getSoftSkills() { return softSkills; }
    public void setSoftSkills(List<String> softSkills) { this.softSkills = softSkills; }
    public List<String> getToolsAndTechnologies() { return toolsAndTechnologies; }
    public void setToolsAndTechnologies(List<String> toolsAndTechnologies) { this.toolsAndTechnologies = toolsAndTechnologies; }
}
`);

  zip.file('src/main/java/com/resumepro/model/Project.java', `package com.resumepro.model;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class Project implements Serializable {
    private String title;
    private String description;
    private List<String> technologies = new ArrayList<>();
    private String projectLink;

    public Project() {}
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public List<String> getTechnologies() { return technologies; }
    public void setTechnologies(List<String> technologies) { this.technologies = technologies; }
    public String getProjectLink() { return projectLink; }
    public void setProjectLink(String projectLink) { this.projectLink = projectLink; }
}
`);

  zip.file('src/main/java/com/resumepro/model/Experience.java', `package com.resumepro.model;

import java.io.Serializable;

public class Experience implements Serializable {
    private String companyName;
    private String jobRole;
    private String duration;
    private String description;

    public Experience() {}
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getJobRole() { return jobRole; }
    public void setJobRole(String jobRole) { this.jobRole = jobRole; }
    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
`);

  zip.file('src/main/java/com/resumepro/model/Certification.java', `package com.resumepro.model;

import java.io.Serializable;

public class Certification implements Serializable {
    private String name;
    private String issuingOrganization;
    private String year;

    public Certification() {}
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getIssuingOrganization() { return issuingOrganization; }
    public void setIssuingOrganization(String issuingOrganization) { this.issuingOrganization = issuingOrganization; }
    public String getYear() { return year; }
    public void setYear(String year) { this.year = year; }
}
`);

  zip.file('src/main/java/com/resumepro/model/ResumeData.java', `package com.resumepro.model;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class ResumeData implements Serializable {
    @NotNull @Valid private PersonalInfo personalInfo = new PersonalInfo();
    @NotNull @Valid private Education education = new Education();
    private Skills skills = new Skills();
    private List<Project> projects = new ArrayList<>();
    private List<Experience> experiences = new ArrayList<>();
    private List<Certification> certifications = new ArrayList<>();
    private boolean fresher = true;
    private String targetRole;

    public ResumeData() {}
    public PersonalInfo getPersonalInfo() { return personalInfo; }
    public void setPersonalInfo(PersonalInfo personalInfo) { this.personalInfo = personalInfo; }
    public Education getEducation() { return education; }
    public void setEducation(Education education) { this.education = education; }
    public Skills getSkills() { return skills; }
    public void setSkills(Skills skills) { this.skills = skills; }
    public List<Project> getProjects() { return projects; }
    public void setProjects(List<Project> projects) { this.projects = projects; }
    public List<Experience> getExperiences() { return experiences; }
    public void setExperiences(List<Experience> experiences) { this.experiences = experiences; }
    public List<Certification> getCertifications() { return certifications; }
    public void setCertifications(List<Certification> certifications) { this.certifications = certifications; }
    public boolean isFresher() { return fresher; }
    public void setFresher(boolean fresher) { this.fresher = fresher; }
    public String getTargetRole() { return targetRole; }
    public void setTargetRole(String targetRole) { this.targetRole = targetRole; }
}
`);

  zip.file('src/main/java/com/resumepro/model/ScoreBreakdown.java', `package com.resumepro.model;

import java.io.Serializable;

public class ScoreBreakdown implements Serializable {
    private double personalInfoScore;
    private double personalInfoMax = 10.0;
    private double educationScore;
    private double educationMax = 15.0;
    private double technicalSkillsScore;
    private double technicalSkillsMax = 20.0;
    private double projectsScore;
    private double projectsMax = 20.0;
    private double experienceScore;
    private double experienceMax = 15.0;
    private double certificationsScore;
    private double certificationsMax = 10.0;
    private double presentationScore;
    private double presentationMax = 10.0;
    private double totalScore;
    private double atsCompatibilityScore;
    private String performanceTier;

    public ScoreBreakdown() {}
    public double getPersonalInfoScore() { return personalInfoScore; }
    public void setPersonalInfoScore(double v) { this.personalInfoScore = v; }
    public double getPersonalInfoMax() { return personalInfoMax; }
    public double getEducationScore() { return educationScore; }
    public void setEducationScore(double v) { this.educationScore = v; }
    public double getEducationMax() { return educationMax; }
    public double getTechnicalSkillsScore() { return technicalSkillsScore; }
    public void setTechnicalSkillsScore(double v) { this.technicalSkillsScore = v; }
    public double getTechnicalSkillsMax() { return technicalSkillsMax; }
    public double getProjectsScore() { return projectsScore; }
    public void setProjectsScore(double v) { this.projectsScore = v; }
    public double getProjectsMax() { return projectsMax; }
    public double getExperienceScore() { return experienceScore; }
    public void setExperienceScore(double v) { this.experienceScore = v; }
    public double getExperienceMax() { return experienceMax; }
    public double getCertificationsScore() { return certificationsScore; }
    public void setCertificationsScore(double v) { this.certificationsScore = v; }
    public double getCertificationsMax() { return certificationsMax; }
    public double getPresentationScore() { return presentationScore; }
    public void setPresentationScore(double v) { this.presentationScore = v; }
    public double getPresentationMax() { return presentationMax; }
    public double getTotalScore() { return totalScore; }
    public void setTotalScore(double v) { this.totalScore = v; }
    public double getAtsCompatibilityScore() { return atsCompatibilityScore; }
    public void setAtsCompatibilityScore(double v) { this.atsCompatibilityScore = v; }
    public String getPerformanceTier() { return performanceTier; }
    public void setPerformanceTier(String v) { this.performanceTier = v; }
}
`);

  zip.file('src/main/java/com/resumepro/model/AnalysisResponse.java', `package com.resumepro.model;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class AnalysisResponse implements Serializable {
    private boolean success;
    private String message;
    private ScoreBreakdown scoreBreakdown = new ScoreBreakdown();
    private List<String> strengths = new ArrayList<>();
    private List<String> missingInformation = new ArrayList<>();
    private List<String> weakPoints = new ArrayList<>();
    private List<String> personalizedSuggestions = new ArrayList<>();
    private List<String> recommendedSkillsToLearn = new ArrayList<>();
    private String aiExecutiveSummary;
    private String disclaimer = "This score is an estimated evaluation based on standard ATS parsing criteria and engineering resume best practices.";

    public AnalysisResponse() {}
    public boolean isSuccess() { return success; }
    public void setSuccess(boolean s) { this.success = s; }
    public String getMessage() { return message; }
    public void setMessage(String m) { this.message = m; }
    public ScoreBreakdown getScoreBreakdown() { return scoreBreakdown; }
    public void setScoreBreakdown(ScoreBreakdown sb) { this.scoreBreakdown = sb; }
    public List<String> getStrengths() { return strengths; }
    public void setStrengths(List<String> s) { this.strengths = s; }
    public List<String> getMissingInformation() { return missingInformation; }
    public void setMissingInformation(List<String> m) { this.missingInformation = m; }
    public List<String> getWeakPoints() { return weakPoints; }
    public void setWeakPoints(List<String> w) { this.weakPoints = w; }
    public List<String> getPersonalizedSuggestions() { return personalizedSuggestions; }
    public void setPersonalizedSuggestions(List<String> p) { this.personalizedSuggestions = p; }
    public List<String> getRecommendedSkillsToLearn() { return recommendedSkillsToLearn; }
    public void setRecommendedSkillsToLearn(List<String> r) { this.recommendedSkillsToLearn = r; }
    public String getAiExecutiveSummary() { return aiExecutiveSummary; }
    public void setAiExecutiveSummary(String a) { this.aiExecutiveSummary = a; }
    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String d) { this.disclaimer = d; }
}
`);

  zip.file('src/main/java/com/resumepro/service/ResumeScoringService.java', `package com.resumepro.service;

import com.resumepro.model.*;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.regex.Pattern;

@Service
public class ResumeScoringService {
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9+_.-]+@(.+)$");
    private static final List<String> ACTION_VERBS = Arrays.asList(
            "built", "developed", "created", "designed", "engineered", "implemented", "optimized",
            "spearheaded", "orchestrated", "automated", "enhanced", "resolved", "collaborated"
    );

    public AnalysisResponse analyzeResume(ResumeData data) {
        AnalysisResponse response = new AnalysisResponse();
        ScoreBreakdown breakdown = new ScoreBreakdown();
        List<String> strengths = new ArrayList<>();
        List<String> missingInfo = new ArrayList<>();
        List<String> weakPoints = new ArrayList<>();
        List<String> suggestions = new ArrayList<>();

        // 1. Personal (10)
        double pScore = 0;
        var p = data.getPersonalInfo();
        if (p != null) {
            if (p.getFullName() != null && !p.getFullName().trim().isEmpty()) pScore += 2;
            else missingInfo.add("Full Name is missing");
            if (p.getEmail() != null && EMAIL_PATTERN.matcher(p.getEmail()).matches()) pScore += 2;
            else missingInfo.add("Valid email is missing");
            if (p.getPhone() != null && p.getPhone().trim().length() >= 7) pScore += 2;
            else missingInfo.add("Phone number is missing");
            if (p.getCity() != null && !p.getCity().trim().isEmpty()) pScore += 1;
            if (p.getLinkedInUrl() != null && p.getLinkedInUrl().contains("linkedin.com")) {
                pScore += 2;
                strengths.add("LinkedIn profile included for recruiter verification.");
            } else {
                weakPoints.add("No LinkedIn profile provided.");
                suggestions.add("Add your customized LinkedIn URL.");
            }
            if (p.getGitHubUrl() != null && p.getGitHubUrl().contains("github.com")) {
                pScore += 1;
                strengths.add("GitHub profile included to showcase repositories.");
            }
        }
        breakdown.setPersonalInfoScore(Math.min(10.0, pScore));

        // 2. Education (15)
        double eduScore = 0;
        var edu = data.getEducation();
        if (edu != null) {
            if (edu.getCollegeName() != null && !edu.getCollegeName().trim().isEmpty()) eduScore += 3;
            if (edu.getDegree() != null && !edu.getDegree().trim().isEmpty()) eduScore += 2;
            if (edu.getBranch() != null && !edu.getBranch().trim().isEmpty()) eduScore += 2;
            if (edu.getGraduationYear() != null && !edu.getGraduationYear().trim().isEmpty()) eduScore += 3;
            if (edu.getScore() != null && !edu.getScore().trim().isEmpty()) {
                eduScore += 5;
                strengths.add("Academic score clearly stated: " + edu.getScore());
            } else {
                weakPoints.add("Academic score (CGPA/Percentage) missing.");
            }
        }
        breakdown.setEducationScore(Math.min(15.0, eduScore));

        // 3. Skills (20)
        double sScore = 0;
        var s = data.getSkills();
        int prog = s != null && s.getProgrammingLanguages() != null ? s.getProgrammingLanguages().size() : 0;
        int tech = s != null && s.getTechnicalSkills() != null ? s.getTechnicalSkills().size() : 0;
        int tools = s != null && s.getToolsAndTechnologies() != null ? s.getToolsAndTechnologies().size() : 0;
        int soft = s != null && s.getSoftSkills() != null ? s.getSoftSkills().size() : 0;
        if (prog >= 3) sScore += 6; else if (prog >= 1) sScore += 3 + prog;
        if (tech >= 4) sScore += 6; else if (tech >= 1) sScore += tech * 1.5;
        if (tools >= 3) sScore += 4; else if (tools >= 1) sScore += tools * 1.3;
        if (soft >= 3) sScore += 4; else if (soft >= 1) sScore += soft * 1.3;
        breakdown.setTechnicalSkillsScore(Math.min(20.0, sScore));

        // 4. Projects (20)
        double projScore = 0;
        var projs = data.getProjects() != null ? data.getProjects() : Collections.<Project>emptyList();
        if (projs.size() >= 2) projScore += 8; else if (projs.size() == 1) projScore += 4;
        boolean hasTech = false, hasDesc = false;
        for (var pr : projs) {
            if (pr.getTechnologies() != null && !pr.getTechnologies().isEmpty()) hasTech = true;
            if (pr.getDescription() != null && pr.getDescription().length() > 50) hasDesc = true;
        }
        if (hasTech) projScore += 6;
        if (hasDesc) projScore += 6;
        breakdown.setProjectsScore(Math.min(20.0, projScore));

        // 5. Experience (15) - Fresher Friendly
        double expScore = 0;
        var exps = data.getExperiences() != null ? data.getExperiences() : Collections.<Experience>emptyList();
        if (!exps.isEmpty()) {
            expScore = Math.min(15.0, 5 + exps.size() * 5);
        } else if (data.isFresher()) {
            expScore = Math.min(15.0, (projScore >= 14 ? 8 : 4) + (prog + tech >= 6 ? 5 : 2) + 2);
            strengths.add("Fresher fairness active: Evaluated academic projects without corporate bias.");
        }
        breakdown.setExperienceScore(Math.min(15.0, expScore));

        // 6. Certifications (10)
        double certScore = 0;
        var certs = data.getCertifications() != null ? data.getCertifications() : Collections.<Certification>emptyList();
        if (certs.size() >= 2) certScore = 10;
        else if (certs.size() == 1) certScore = 7;
        else if (data.isFresher()) certScore = 4;
        breakdown.setCertificationsScore(Math.min(10.0, certScore));

        // 7. Presentation (10)
        double presScore = 6;
        if (p != null && p.getSummary() != null && p.getSummary().length() > 30) presScore += 4;
        breakdown.setPresentationScore(Math.min(10.0, presScore));

        double total = breakdown.getPersonalInfoScore() + breakdown.getEducationScore()
                + breakdown.getTechnicalSkillsScore() + breakdown.getProjectsScore()
                + breakdown.getExperienceScore() + breakdown.getCertificationsScore()
                + breakdown.getPresentationScore();
        breakdown.setTotalScore(Math.min(100.0, Math.round(total * 10.0) / 10.0));
        breakdown.setAtsCompatibilityScore(Math.min(95.0, 55 + (total * 0.4)));

        if (total >= 80) breakdown.setPerformanceTier("Excellent");
        else if (total >= 60) breakdown.setPerformanceTier("Good");
        else if (total >= 40) breakdown.setPerformanceTier("Needs Improvement");
        else breakdown.setPerformanceTier("Poor");

        response.setSuccess(true);
        response.setScoreBreakdown(breakdown);
        response.setStrengths(strengths);
        response.setMissingInformation(missingInfo);
        response.setWeakPoints(weakPoints);
        response.setPersonalizedSuggestions(suggestions);
        response.setRecommendedSkillsToLearn(Arrays.asList("Docker", "Spring Boot REST", "PostgreSQL", "Git", "React"));
        response.setAiExecutiveSummary("Resume evaluated via Java Spring Boot backend scoring engine.");
        return response;
    }
}
`);

  zip.file('src/main/java/com/resumepro/controller/ResumeAnalysisController.java', `package com.resumepro.controller;

import com.resumepro.model.*;
import com.resumepro.service.ResumeScoringService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/resume")
@CrossOrigin(origins = "*")
public class ResumeAnalysisController {
    @Autowired private ResumeScoringService scoringService;

    @PostMapping("/analyze")
    public ResponseEntity<AnalysisResponse> analyze(@Valid @RequestBody ResumeData resumeData) {
        return ResponseEntity.ok(scoringService.analyzeResume(resumeData));
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("ResumePro Java Spring Boot Backend is UP!");
    }
}
`);

  // Static web assets inside src/main/resources/static/
  zip.file('src/main/resources/static/index.html', `<!DOCTYPE html>
<html>
<head><title>ResumePro</title></head>
<body><h1>ResumePro Java Spring Boot Server Running!</h1><p>Visit http://localhost:8080</p></body>
</html>`);

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ResumePro-Java-SpringBoot-Project.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
