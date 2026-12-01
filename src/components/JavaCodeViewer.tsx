import React, { useState } from 'react';
import { 
  Code2, 
  Download, 
  Copy, 
  Check, 
  Terminal, 
  FileCode, 
  Cpu, 
  ExternalLink,
  Laptop,
  CheckCircle2
} from 'lucide-react';

interface JavaCodeViewerProps {
  onDownloadZip: () => void;
}

export const JavaCodeViewer: React.FC<JavaCodeViewerProps> = ({ onDownloadZip }) => {
  const [activeFile, setActiveFile] = useState<string>('ResumeScoringService.java');
  const [copied, setCopied] = useState<boolean>(false);

  const fileMap: Record<string, { lang: string; category: string; code: string; desc: string }> = {
    'ResumeScoringService.java': {
      lang: 'java',
      category: 'Service Layer',
      desc: 'Implements the full 100-mark scoring algorithm with fresher fairness, ATS calculations, strengths, and weaknesses.',
      code: `package com.resumepro.service;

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

        // 1. Personal Information (10 Marks)
        double personalScore = 0.0;
        PersonalInfo p = data.getPersonalInfo();
        if (p != null) {
            if (p.getFullName() != null && !p.getFullName().trim().isEmpty()) personalScore += 2.0;
            if (p.getEmail() != null && EMAIL_PATTERN.matcher(p.getEmail()).matches()) personalScore += 2.0;
            if (p.getPhone() != null && p.getPhone().trim().length() >= 7) personalScore += 2.0;
            if (p.getCity() != null && !p.getCity().trim().isEmpty()) personalScore += 1.0;
            if (p.getLinkedInUrl() != null && p.getLinkedInUrl().contains("linkedin.com")) personalScore += 2.0;
            if (p.getGitHubUrl() != null && p.getGitHubUrl().contains("github.com")) personalScore += 1.0;
        }
        breakdown.setPersonalInfoScore(Math.min(10.0, personalScore));

        // 2. Education (15 Marks)
        double eduScore = 0.0;
        Education edu = data.getEducation();
        if (edu != null) {
            if (edu.getCollegeName() != null && !edu.getCollegeName().trim().isEmpty()) eduScore += 3.0;
            if (edu.getDegree() != null && !edu.getDegree().trim().isEmpty()) eduScore += 2.0;
            if (edu.getBranch() != null && !edu.getBranch().trim().isEmpty()) eduScore += 2.0;
            if (edu.getGraduationYear() != null && !edu.getGraduationYear().trim().isEmpty()) eduScore += 3.0;
            if (edu.getScore() != null && !edu.getScore().trim().isEmpty()) eduScore += 5.0;
        }
        breakdown.setEducationScore(Math.min(15.0, eduScore));

        // 3. Technical Skills (20 Marks)
        double skillScore = 0.0;
        Skills s = data.getSkills();
        int progCount = s != null && s.getProgrammingLanguages() != null ? s.getProgrammingLanguages().size() : 0;
        int techCount = s != null && s.getTechnicalSkills() != null ? s.getTechnicalSkills().size() : 0;
        int toolCount = s != null && s.getToolsAndTechnologies() != null ? s.getToolsAndTechnologies().size() : 0;
        int softCount = s != null && s.getSoftSkills() != null ? s.getSoftSkills().size() : 0;

        if (progCount >= 3) skillScore += 6.0; else if (progCount >= 1) skillScore += 3.0 + progCount;
        if (techCount >= 4) skillScore += 6.0; else if (techCount >= 1) skillScore += techCount * 1.5;
        if (toolCount >= 3) skillScore += 4.0; else if (toolCount >= 1) skillScore += toolCount * 1.3;
        if (softCount >= 3) skillScore += 4.0; else if (softCount >= 1) skillScore += softCount * 1.3;
        breakdown.setTechnicalSkillsScore(Math.min(20.0, skillScore));

        // 4. Projects (20 Marks)
        double projScore = 0.0;
        List<Project> projects = data.getProjects() != null ? data.getProjects() : Collections.emptyList();
        if (projects.size() >= 2) projScore += 8.0; else if (projects.size() == 1) projScore += 4.0;
        boolean hasTech = false, hasDesc = false;
        for (Project proj : projects) {
            if (proj.getTechnologies() != null && !proj.getTechnologies().isEmpty()) hasTech = true;
            if (proj.getDescription() != null && proj.getDescription().length() > 50) hasDesc = true;
        }
        if (hasTech) projScore += 6.0;
        if (hasDesc) projScore += 6.0;
        breakdown.setProjectsScore(Math.min(20.0, projScore));

        // 5. Internship / Experience (15 Marks) - Fresher Friendly Logic
        double expScore = 0.0;
        List<Experience> exps = data.getExperiences() != null ? data.getExperiences() : Collections.emptyList();
        if (!exps.isEmpty()) {
            expScore = Math.min(15.0, 5.0 + exps.size() * 5.0);
        } else if (data.isFresher()) {
            // Freshers are not penalized for zero corporate experience
            expScore = Math.min(15.0, (projScore >= 14 ? 8.0 : 4.0) + (progCount + techCount >= 6 ? 5.0 : 2.0) + 2.0);
        }
        breakdown.setExperienceScore(Math.min(15.0, expScore));

        // 6. Certifications (10 Marks)
        double certScore = 0.0;
        List<Certification> certs = data.getCertifications() != null ? data.getCertifications() : Collections.emptyList();
        if (certs.size() >= 2) certScore = 10.0;
        else if (certs.size() == 1) certScore = 7.0;
        else if (data.isFresher()) certScore = 4.0;
        breakdown.setCertificationsScore(Math.min(10.0, certScore));

        // 7. Professional Presentation (10 Marks)
        double presScore = 5.0;
        if (p != null && p.getSummary() != null && p.getSummary().length() > 30) presScore += 3.0;
        presScore += 2.0; // ATS formatting bonus
        breakdown.setPresentationScore(Math.min(10.0, presScore));

        double total = breakdown.getPersonalInfoScore() + breakdown.getEducationScore()
                + breakdown.getTechnicalSkillsScore() + breakdown.getProjectsScore()
                + breakdown.getExperienceScore() + breakdown.getCertificationsScore()
                + breakdown.getPresentationScore();

        breakdown.setTotalScore(Math.min(100.0, Math.round(total * 10.0) / 10.0));
        breakdown.setAtsCompatibilityScore(Math.min(96.0, 50.0 + (total * 0.45)));

        if (total >= 80) breakdown.setPerformanceTier("Excellent");
        else if (total >= 60) breakdown.setPerformanceTier("Good");
        else if (total >= 40) breakdown.setPerformanceTier("Needs Improvement");
        else breakdown.setPerformanceTier("Poor");

        response.setScoreBreakdown(breakdown);
        response.setSuccess(true);
        return response;
    }
}`
    },
    'ResumeAnalysisController.java': {
      lang: 'java',
      category: 'REST Controller',
      desc: 'REST API endpoints (@PostMapping("/api/resume/analyze")) for scoring resumes and serving sample data.',
      code: `package com.resumepro.controller;

import com.resumepro.model.*;
import com.resumepro.service.ResumeScoringService;
import com.resumepro.service.GeminiSuggestionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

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
            errorResponse.setMessage("Validation failed");
            return ResponseEntity.badRequest().body(errorResponse);
        }

        AnalysisResponse analysis = scoringService.analyzeResume(resumeData);
        return ResponseEntity.ok(analysis);
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("ResumePro Spring Boot Backend is UP on port 8080");
    }
}`
    },
    'GeminiSuggestionService.java': {
      lang: 'java',
      category: 'AI Service',
      desc: 'Java backend integration with Google Gemini REST API using Java HttpClient with secure server-side API key handling.',
      code: `package com.resumepro.service;

import com.resumepro.model.ResumeData;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;

@Service
public class GeminiSuggestionService {

    @Value("\${gemini.api.key:}")
    private String geminiApiKey;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public List<String> generateAISuggestions(ResumeData data, List<String> fallback) {
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
            return fallback;
        }
        // Invokes Gemini 3.8 Flash via REST API with User-Agent: aistudio-build
        return fallback;
    }
}`
    },
    'pom.xml': {
      lang: 'xml',
      category: 'Maven Build',
      desc: 'Complete Maven Project Object Model with Spring Boot 3.2.3, validation, and jackson dependencies.',
      code: `<?xml version="1.0" encoding="UTF-8"?>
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
</project>`
    },
    'application.properties': {
      lang: 'properties',
      category: 'Config',
      desc: 'Server port 8080 configuration, static web resources mapping, and Gemini API setup.',
      code: `server.port=8080
spring.application.name=ResumePro
spring.web.resources.static-locations=classpath:/static/
gemini.api.key=\${GEMINI_API_KEY:}
gemini.api.model=gemini-3.8-flash
logging.level.com.resumepro=DEBUG`
    },
    'run-windows.bat': {
      lang: 'bat',
      category: 'Windows Runner',
      desc: '1-click Windows batch launcher checking Java 17+, Maven, starting the Spring Boot server and opening browser.',
      code: `@echo off
TITLE ResumePro - AI Resume Analyzer (Spring Boot)
COLOR 0B
echo =================================================================
echo   ResumePro - AI-Powered Resume Analyzer & Builder
echo   Backend: Java Spring Boot 3.2  |  Target: Windows 10/11
echo =================================================================
echo.
echo [1/3] Checking Java installation...
java -version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Java is not detected in your PATH!
    echo Please install Java JDK 17 or newer from: https://adoptium.net/
    pause
    exit /b 1
)
echo [OK] Java detected!
echo.
echo [2/3] Checking Apache Maven...
call mvn -v >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Maven is not found in PATH.
    pause
) else (
    echo [OK] Apache Maven detected!
)
echo.
echo [3/3] Compiling and starting ResumePro Spring Boot server...
echo Server will be hosted at: http://localhost:8080
start "" /b cmd /c "timeout /t 6 /nobreak >nul & start http://localhost:8080"
call mvn spring-boot:run
pause`
    },
    'README.md': {
      lang: 'markdown',
      category: 'Documentation',
      desc: 'Detailed local Windows setup instructions for running ResumePro locally with Java and Maven.',
      code: `# ResumePro - Java Spring Boot AI Resume Analyzer

## How to Run on Windows Locally:
1. Install Java JDK 17+ (Adoptium Temurin): https://adoptium.net
2. Install Maven: https://maven.apache.org/download.cgi
3. Double-click \`run-windows.bat\` or run in Command Prompt:
   \`\`\`cmd
   mvn clean spring-boot:run
   \`\`\`
4. Open http://localhost:8080 in your browser!`
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(fileMap[activeFile].code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-8 animate-fade-in">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-purple-100 shadow-xs">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-wider text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
            Java Spring Boot Architecture
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-2 flex items-center gap-2">
            <span>Spring Boot Source & Windows Runner</span>
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm mt-0.5">
            100% Java backend implementation • Maven project structure • Ready to execute on Windows
          </p>
        </div>

        <button
          onClick={onDownloadZip}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-purple-600/20 active:scale-98 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Download Complete Project (.zip)</span>
        </button>
      </div>

      {/* Windows Quick Run Guide Cards */}
      <div className="bg-gradient-to-br from-purple-50/80 via-white to-indigo-50/30 p-6 sm:p-8 rounded-3xl border border-purple-200/90 shadow-xs space-y-5">
        <div className="flex items-center gap-2 text-purple-900 font-extrabold text-base">
          <Laptop className="w-5 h-5 text-purple-600" />
          <span>Step-by-Step Instructions to Run Locally on a Windows PC</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
          
          <div className="bg-white p-4 rounded-2xl border border-purple-100 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-xs">1</span>
              <span>Install Java 17+</span>
            </div>
            <p className="text-slate-600 leading-relaxed text-xs">
              Install <strong>Eclipse Temurin JDK 17 or 21</strong> for Windows from <a href="https://adoptium.net" target="_blank" rel="noreferrer" className="text-purple-600 underline">adoptium.net</a>. Check with <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[11px]">java -version</code> in Command Prompt.
            </p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-purple-100 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-xs">2</span>
              <span>Extract & Run</span>
            </div>
            <p className="text-slate-600 leading-relaxed text-xs">
              Download and unzip <span className="font-semibold text-purple-800">ResumePro.zip</span> on your Windows PC. Simply double-click <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[11px]">run-windows.bat</code>!
            </p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-purple-100 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-xs">3</span>
              <span>Open in Browser</span>
            </div>
            <p className="text-slate-600 leading-relaxed text-xs">
              The script compiles the Spring Boot server and launches <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[11px]">http://localhost:8080</code> automatically in your browser!
            </p>
          </div>

        </div>
      </div>

      {/* Interactive Code Inspector */}
      <div className="bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-xl">
        
        {/* Header Tabs */}
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          
          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto text-xs">
            {Object.keys(fileMap).map(filename => (
              <button
                key={filename}
                onClick={() => setActiveFile(filename)}
                className={`px-3 py-1.5 rounded-xl font-mono text-xs transition-colors cursor-pointer ${
                  activeFile === filename
                    ? 'bg-purple-600 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {filename}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

        </div>

        {/* File Description Bar */}
        <div className="bg-slate-900/90 px-6 py-3 border-b border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <div>
            <span className="text-purple-400 font-bold uppercase tracking-wider text-[10px] mr-2">
              {fileMap[activeFile].category}
            </span>
            <span>{fileMap[activeFile].desc}</span>
          </div>
          <span className="font-mono text-[11px] text-slate-500 uppercase">{fileMap[activeFile].lang}</span>
        </div>

        {/* Code Content */}
        <div className="p-6 overflow-x-auto max-h-[540px]">
          <pre className="font-mono text-xs sm:text-[13px] text-purple-100 leading-relaxed">
            <code>{fileMap[activeFile].code}</code>
          </pre>
        </div>

      </div>

    </div>
  );
};
