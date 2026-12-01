# ResumePro - AI-Powered Resume Analyzer & Builder

A complete, professional, responsive AI-powered Resume Analyzer website built with **Java Spring Boot 3**, **HTML5**, **CSS3**, and **JavaScript**, running with **Maven**.

---

## 🌟 Key Features

1. **100-Point Scoring System**:
   - **Personal Information**: 10 marks
   - **Education**: 15 marks
   - **Technical Skills**: 20 marks
   - **Projects**: 20 marks
   - **Internship / Experience**: 15 marks *(with Fresher Fairness evaluation)*
   - **Certifications**: 10 marks
   - **Professional Presentation**: 10 marks
   - **Total**: 100 marks

2. **Fresher-Friendly Evaluation**:
   - Freshers are not penalized for having zero corporate work experience.
   - The engine automatically reallocates and evaluates project depth, technical rigor, and academic coursework.

3. **ATS Compatibility Gauge & Insights**:
   - Calculates candidate readability score.
   - Highlights strengths, missing critical details, weak points, and actionable next steps.

4. **AI-Powered Recommendations**:
   - Connected with Google Gemini API for personalized suggestions.
   - Fallback expert rule-based engine when offline.

5. **Resume Generator & PDF Export**:
   - Live preview in multiple professional themes.
   - Instant 1-click PDF download formatted cleanly for recruiters.

---

## 💻 How to Run on a Windows Computer

### Prerequisites
1. **Java JDK 17 or higher** (e.g., Eclipse Temurin JDK 17 or 21):
   - Download: [https://adoptium.net](https://adoptium.net)
   - Verify in Windows Command Prompt:
     ```cmd
     java -version
     ```
2. **Apache Maven 3.8+**:
   - Download: [https://maven.apache.org/download.cgi](https://maven.apache.org/download.cgi)
   - Verify in Windows Command Prompt:
     ```cmd
     mvn -version
     ```

### Option A: One-Click Windows Run (Recommended)
Simply double-click the `run-windows.bat` file in the root directory!
- The batch script automatically verifies Java and Maven.
- It starts the Spring Boot server on port `8080`.
- It opens your web browser to `http://localhost:8080`.

### Option B: Running via Terminal / Command Prompt
Open Command Prompt (`cmd`) or PowerShell in the project directory and run:
```cmd
mvn clean spring-boot:run
```
Once you see `Started ResumeProApplication in ... seconds`:
Open your browser and navigate to:
```
http://localhost:8080
```

### Option C: Running via IDE (IntelliJ IDEA / Eclipse / VS Code)
1. Open IntelliJ IDEA or Eclipse.
2. Select **File > Open** and choose this project folder (it will detect `pom.xml`).
3. Allow Maven to import dependencies.
4. Locate `src/main/java/com/resumepro/ResumeProApplication.java`.
5. Right-click and choose **Run 'ResumeProApplication.main()'**.
6. Open `http://localhost:8080` in your browser.

---

## 📁 Clean, Beginner-Friendly Project Structure

```
resumepro/
├── pom.xml                                  <- Maven dependencies & build config
├── run-windows.bat                          <- One-click Windows starter script
├── README.md                                <- Windows setup & API documentation
├── src/
│   ├── main/
│   │   ├── java/com/resumepro/
│   │   │   ├── ResumeProApplication.java    <- Main Spring Boot runner
│   │   │   ├── controller/
│   │   │   │   └── ResumeAnalysisController.java <- REST API endpoints (/api/resume/analyze)
│   │   │   ├── model/
│   │   │   │   ├── PersonalInfo.java        <- Personal contact data & links
│   │   │   │   ├── Education.java           <- Degree, college, CGPA
│   │   │   │   ├── Skills.java              <- Categorized languages, tools & skills
│   │   │   │   ├── Project.java             <- Projects with tech stack & links
│   │   │   │   ├── Experience.java          <- Internships / work experience
│   │   │   │   ├── Certification.java       <- Credentials & issuing organizations
│   │   │   │   ├── ResumeData.java          <- Complete input payload
│   │   │   │   ├── ScoreBreakdown.java      <- 7-criteria scoring breakdown
│   │   │   │   └── AnalysisResponse.java    <- Response with scores, ATS, strengths
│   │   │   └── service/
│   │   │       ├── ResumeScoringService.java     <- Java 100-mark scoring engine
│   │   │       └── GeminiSuggestionService.java  <- AI integration with Gemini
│   │   └── resources/
│   │       ├── application.properties       <- Server port & configuration
│   │       └── static/                      <- Frontend HTML5, CSS3, JS files
│   │           ├── index.html
│   │           ├── css/styles.css
│   │           └── js/app.js
```

---

## 🔌 REST API Endpoints

### 1. Analyze Resume
- **Endpoint**: `POST /api/resume/analyze`
- **Content-Type**: `application/json`
- **Sample Request**:
```json
{
  "personalInfo": {
    "fullName": "Aarav Sharma",
    "email": "aarav.sharma@example.com",
    "phone": "+91 9876543210",
    "city": "Bengaluru",
    "linkedInUrl": "https://linkedin.com/in/aaravsharma",
    "gitHubUrl": "https://github.com/aaravsharma",
    "summary": "Enthusiastic Software Engineer with hands-on experience in Java Spring Boot and React."
  },
  "education": {
    "collegeName": "National Institute of Technology",
    "degree": "B.Tech",
    "branch": "Computer Science",
    "graduationYear": "2025",
    "score": "8.8 CGPA"
  },
  "skills": {
    "programmingLanguages": ["Java", "SQL", "JavaScript"],
    "technicalSkills": ["Spring Boot", "React", "REST APIs", "PostgreSQL"],
    "softSkills": ["Problem Solving", "Teamwork"],
    "toolsAndTechnologies": ["Git", "Docker", "Postman"]
  },
  "projects": [
    {
      "title": "Cloud Task Manager",
      "description": "Engineered distributed task queue using Spring Boot, handling 1000+ requests/sec.",
      "technologies": ["Java", "Spring Boot", "PostgreSQL"],
      "projectLink": "https://github.com/aaravsharma/task-mgr"
    }
  ],
  "experiences": [],
  "certifications": [
    {
      "name": "AWS Certified Cloud Practitioner",
      "issuingOrganization": "Amazon Web Services",
      "year": "2024"
    }
  ],
  "fresher": true
}
```

### 2. Sample Fresher Data
- **Endpoint**: `GET /api/resume/sample`

### 3. Health Check
- **Endpoint**: `GET /api/resume/health`
