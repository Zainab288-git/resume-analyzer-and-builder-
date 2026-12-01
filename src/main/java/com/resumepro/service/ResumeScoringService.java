package com.resumepro.service;

import com.resumepro.model.*;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Pattern;

@Service
public class ResumeScoringService {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9+_.-]+@(.+)$");
    private static final List<String> ACTION_VERBS = Arrays.asList(
            "built", "developed", "created", "designed", "engineered", "implemented", "optimized",
            "spearheaded", "orchestrated", "automated", "enhanced", "resolved", "collaborated",
            "integrated", "deployed", "refactored", "analyzed", "delivered", "maintained", "led"
    );

    public AnalysisResponse analyzeResume(ResumeData data) {
        AnalysisResponse response = new AnalysisResponse();
        ScoreBreakdown breakdown = new ScoreBreakdown();

        List<String> strengths = new ArrayList<>();
        List<String> missingInfo = new ArrayList<>();
        List<String> weakPoints = new ArrayList<>();
        List<String> suggestions = new ArrayList<>();
        List<String> recommendedSkills = new ArrayList<>();

        // 1. Personal Information (10 Marks)
        double personalScore = 0.0;
        PersonalInfo p = data.getPersonalInfo();
        if (p != null) {
            if (p.getFullName() != null && !p.getFullName().trim().isEmpty()) {
                personalScore += 2.0;
            } else {
                missingInfo.add("Full Name is missing in Personal Information.");
            }

            if (p.getEmail() != null && EMAIL_PATTERN.matcher(p.getEmail().trim()).matches()) {
                personalScore += 2.0;
            } else {
                missingInfo.add("Valid professional email address is missing.");
            }

            if (p.getPhone() != null && p.getPhone().trim().length() >= 7) {
                personalScore += 2.0;
            } else {
                missingInfo.add("Contact phone number is missing.");
            }

            if (p.getCity() != null && !p.getCity().trim().isEmpty()) {
                personalScore += 1.0;
            } else {
                missingInfo.add("City / Location is missing.");
            }

            if (p.getLinkedInUrl() != null && p.getLinkedInUrl().toLowerCase().contains("linkedin.com")) {
                personalScore += 2.0;
                strengths.add("LinkedIn profile included for recruiter verification.");
            } else {
                weakPoints.add("No LinkedIn profile provided; recruiters frequently cross-check profiles.");
                suggestions.add("Add your customized LinkedIn URL (e.g. linkedin.com/in/yourname) to boost credibility.");
            }

            if (p.getGitHubUrl() != null && p.getGitHubUrl().toLowerCase().contains("github.com")) {
                personalScore += 1.0;
                strengths.add("GitHub profile included to showcase active code repositories.");
            } else {
                suggestions.add("Include a GitHub profile link so hiring managers can inspect your coding projects.");
            }
        } else {
            missingInfo.add("Complete Personal Information section is missing.");
        }
        breakdown.setPersonalInfoScore(Math.min(10.0, personalScore));

        // 2. Education (15 Marks)
        double eduScore = 0.0;
        Education edu = data.getEducation();
        if (edu != null) {
            if (edu.getCollegeName() != null && !edu.getCollegeName().trim().isEmpty()) {
                eduScore += 3.0;
            } else {
                missingInfo.add("College / University name is missing.");
            }

            if (edu.getDegree() != null && !edu.getDegree().trim().isEmpty()) {
                eduScore += 2.0;
            }
            if (edu.getBranch() != null && !edu.getBranch().trim().isEmpty()) {
                eduScore += 2.0;
            }

            if (edu.getGraduationYear() != null && !edu.getGraduationYear().trim().isEmpty()) {
                eduScore += 3.0;
            } else {
                missingInfo.add("Graduation year is missing; recruiters use this to determine batch eligibility.");
            }

            if (edu.getScore() != null && !edu.getScore().trim().isEmpty()) {
                eduScore += 5.0;
                strengths.add("Academic score (CGPA/Percentage) clearly specified: " + edu.getScore());
            } else {
                weakPoints.add("CGPA or Percentage not mentioned in Education.");
                suggestions.add("Add your CGPA or percentage, especially as a fresher to establish academic diligence.");
            }
        }
        breakdown.setEducationScore(Math.min(15.0, eduScore));

        // 3. Technical Skills (20 Marks)
        double skillScore = 0.0;
        Skills s = data.getSkills();
        int progCount = 0;
        int techCount = 0;
        int softCount = 0;
        int toolCount = 0;

        if (s != null) {
            progCount = s.getProgrammingLanguages() != null ? s.getProgrammingLanguages().size() : 0;
            techCount = s.getTechnicalSkills() != null ? s.getTechnicalSkills().size() : 0;
            softCount = s.getSoftSkills() != null ? s.getSoftSkills().size() : 0;
            toolCount = s.getToolsAndTechnologies() != null ? s.getToolsAndTechnologies().size() : 0;

            // Programming languages (up to 6 pts)
            if (progCount >= 3) {
                skillScore += 6.0;
                strengths.add("Strong foundation of programming languages (" + progCount + " languages listed).");
            } else if (progCount >= 1) {
                skillScore += 3.0 + (progCount * 1.0);
            } else {
                missingInfo.add("No primary programming languages listed (e.g. Java, Python, C++, JavaScript).");
                suggestions.add("Add primary programming languages relevant to your desired developer track.");
            }

            // Technical skills / frameworks (up to 6 pts)
            if (techCount >= 4) {
                skillScore += 6.0;
            } else if (techCount >= 1) {
                skillScore += techCount * 1.5;
            } else {
                weakPoints.add("Technical frameworks and domain skills are sparse.");
                suggestions.add("List core frameworks such as Spring Boot, React, Node.js, SQL, REST APIs.");
            }

            // Tools and Technologies (up to 4 pts)
            if (toolCount >= 3) {
                skillScore += 4.0;
                strengths.add("Familiarity with industry tools demonstrated (Git, Docker, Postman, Linux, etc.).");
            } else if (toolCount >= 1) {
                skillScore += toolCount * 1.3;
            } else {
                suggestions.add("Mention essential developer tools like Git, GitHub, Maven/Gradle, Postman, and Docker.");
            }

            // Soft Skills (up to 4 pts)
            if (softCount >= 3) {
                skillScore += 4.0;
            } else if (softCount >= 1) {
                skillScore += softCount * 1.3;
            } else {
                suggestions.add("Add 3-4 soft skills such as Problem Solving, Agile Collaboration, and Communication.");
            }
        }
        breakdown.setTechnicalSkillsScore(Math.min(20.0, skillScore));

        // 4. Projects (20 Marks)
        double projectScore = 0.0;
        List<Project> projects = data.getProjects() != null ? data.getProjects() : Collections.emptyList();
        if (!projects.isEmpty()) {
            if (projects.size() >= 3) {
                projectScore += 8.0;
                strengths.add("Rich project portfolio with " + projects.size() + " technical projects.");
            } else if (projects.size() >= 2) {
                projectScore += 6.0;
            } else {
                projectScore += 3.5;
                weakPoints.add("Only 1 project listed; candidate resumes are much stronger with 2-3 detailed projects.");
                suggestions.add("Add at least 2 full-stack or domain-specific projects showing end-to-end development.");
            }

            boolean hasTechStack = false;
            boolean hasLink = false;
            boolean hasGoodDescription = false;

            for (Project proj : projects) {
                if (proj.getTechnologies() != null && !proj.getTechnologies().isEmpty()) {
                    hasTechStack = true;
                }
                if (proj.getProjectLink() != null && !proj.getProjectLink().trim().isEmpty()) {
                    hasLink = true;
                }
                if (proj.getDescription() != null && proj.getDescription().trim().length() > 60) {
                    hasGoodDescription = true;
                }
            }

            if (hasTechStack) {
                projectScore += 5.0;
                strengths.add("Project tech stacks clearly identified.");
            } else {
                suggestions.add("Tag the exact technologies used for each project (e.g. Java, Spring Boot, MySQL, React).");
            }

            if (hasGoodDescription) {
                projectScore += 4.5;
            } else {
                weakPoints.add("Project descriptions are brief and lack implementation details.");
                suggestions.add("Expand project descriptions with the problem solved, architecture used, and quantifiable results.");
            }

            if (hasLink) {
                projectScore += 2.5;
                strengths.add("Live demo or GitHub repository links provided for projects.");
            } else {
                suggestions.add("Include live deployment URLs or GitHub repository links for your top projects.");
            }
        } else {
            missingInfo.add("No projects listed. Projects are the centerpiece of an engineering fresher resume!");
            suggestions.add("Urgent: Add 2-3 academic or personal projects showcasing real-world problem-solving.");
        }
        breakdown.setProjectsScore(Math.min(20.0, projectScore));

        // 5. Internship and Work Experience (15 Marks) - Fresher-Friendly Logic
        double expScore = 0.0;
        List<Experience> experiences = data.getExperiences() != null ? data.getExperiences() : Collections.emptyList();

        if (experiences.size() > 0) {
            // User provided experience/internships
            if (experiences.size() >= 2) {
                expScore += 7.0;
            } else {
                expScore += 5.0;
            }

            for (Experience exp : experiences) {
                if (exp.getCompanyName() != null && !exp.getCompanyName().trim().isEmpty()) expScore += 2.0;
                if (exp.getJobRole() != null && !exp.getJobRole().trim().isEmpty()) expScore += 2.0;
                if (exp.getDescription() != null && exp.getDescription().trim().length() > 50) expScore += 4.0;
            }
            strengths.add("Prior internship/work experience documented with role and responsibilities.");
        } else {
            // Candidate has no corporate experience
            if (data.isFresher()) {
                // FRESHER FAIRNESS CLAUSE:
                // Do not penalize freshers. Re-evaluate their academic and project rigor:
                double fresherComp = 0.0;
                if (projects.size() >= 2) fresherComp += 6.0;
                if (projects.size() >= 3) fresherComp += 3.0;
                if (progCount + techCount >= 7) fresherComp += 4.0;
                if (edu != null && edu.getScore() != null && !edu.getScore().isEmpty()) fresherComp += 2.0;

                expScore = Math.min(15.0, fresherComp);
                strengths.add("Fresher profile: Evaluated based on project complexity and technical coursework without corporate bias.");
                suggestions.add("Consider pursuing a 2-3 month software development internship or open-source contribution.");
            } else {
                weakPoints.add("No work experience or internship entries provided.");
                suggestions.add("Add any relevant internships, freelance work, or campus technical lead responsibilities.");
            }
        }
        breakdown.setExperienceScore(Math.min(15.0, expScore));

        // 6. Certifications (10 Marks)
        double certScore = 0.0;
        List<Certification> certs = data.getCertifications() != null ? data.getCertifications() : Collections.emptyList();
        if (!certs.isEmpty()) {
            if (certs.size() >= 2) {
                certScore += 10.0;
                strengths.add("Multiple industry certifications (" + certs.size() + ") validating specialized knowledge.");
            } else {
                certScore += 7.0;
                strengths.add("Verified certification listed: " + certs.get(0).getName());
            }
        } else {
            if (data.isFresher() && projectScore >= 16.0) {
                certScore += 4.0; // partial fresher grace for strong projects
            }
            weakPoints.add("No certifications listed.");
            suggestions.add("Earn reputable certifications (e.g. AWS Certified Cloud Practitioner, Oracle Java Associate, Coursera Meta/Google specs).");
        }
        breakdown.setCertificationsScore(Math.min(10.0, certScore));

        // 7. Professional Presentation & Action Verbs (10 Marks)
        double presentationScore = 0.0;
        int actionVerbCount = 0;
        StringBuilder allText = new StringBuilder();

        if (p != null && p.getSummary() != null && p.getSummary().trim().length() >= 40) {
            presentationScore += 3.0;
            strengths.add("Professional summary provided to hook hiring managers in the first 6 seconds.");
        } else {
            suggestions.add("Include a 2-3 sentence impactful Professional Summary highlighting your technical stack and career objective.");
        }

        // Check action verbs across project descriptions and experience
        for (Project proj : projects) {
            if (proj.getDescription() != null) {
                allText.append(" ").append(proj.getDescription().toLowerCase());
            }
        }
        for (Experience exp : experiences) {
            if (exp.getDescription() != null) {
                allText.append(" ").append(exp.getDescription().toLowerCase());
            }
        }

        String corpus = allText.toString();
        for (String verb : ACTION_VERBS) {
            if (corpus.contains(verb)) {
                actionVerbCount++;
            }
        }

        if (actionVerbCount >= 4) {
            presentationScore += 5.0;
            strengths.add("Strong usage of action verbs (" + actionVerbCount + " dynamic verbs detected: developed, engineered, etc.).");
        } else if (actionVerbCount >= 1) {
            presentationScore += 2.5;
            suggestions.add("Use more strong action verbs at the start of bullet points (e.g., Engineered, Architected, Automated, Streamlined).");
        } else {
            weakPoints.add("Descriptions lack high-impact action verbs.");
            suggestions.add("Rewrite project bullets using the Google STAR format: Action Verb + Task + Quantifiable Result.");
        }

        // Formatting completeness bonus
        if (missingInfo.isEmpty()) {
            presentationScore += 2.0;
        } else {
            presentationScore += 1.0;
        }
        breakdown.setPresentationScore(Math.min(10.0, presentationScore));

        // Calculate Total
        double total = breakdown.getPersonalInfoScore() +
                breakdown.getEducationScore() +
                breakdown.getTechnicalSkillsScore() +
                breakdown.getProjectsScore() +
                breakdown.getExperienceScore() +
                breakdown.getCertificationsScore() +
                breakdown.getPresentationScore();

        total = Math.round(total * 10.0) / 10.0;
        breakdown.setTotalScore(Math.min(100.0, total));

        // Tier classification
        if (total >= 80.0) {
            breakdown.setPerformanceTier("Excellent");
        } else if (total >= 60.0) {
            breakdown.setPerformanceTier("Good");
        } else if (total >= 40.0) {
            breakdown.setPerformanceTier("Needs Improvement");
        } else {
            breakdown.setPerformanceTier("Poor");
        }

        // ATS Compatibility Score calculation
        double ats = 50.0;
        if (p != null && p.getEmail() != null && p.getPhone() != null) ats += 10.0;
        if (p != null && p.getLinkedInUrl() != null && !p.getLinkedInUrl().isEmpty()) ats += 5.0;
        if (edu != null && edu.getDegree() != null) ats += 10.0;
        if (progCount >= 2 && techCount >= 2) ats += 10.0;
        if (!projects.isEmpty()) ats += 10.0;
        if (actionVerbCount >= 3) ats += 5.0;
        breakdown.setAtsCompatibilityScore(Math.min(98.0, ats));

        // Curate Recommended Skills
        recommendedSkills.addAll(suggestSkillsBasedOnProfile(s, projects));

        response.setSuccess(true);
        response.setMessage("Resume analysis completed successfully.");
        response.setScoreBreakdown(breakdown);
        response.setStrengths(strengths);
        response.setMissingInformation(missingInfo);
        response.setWeakPoints(weakPoints);
        response.setPersonalizedSuggestions(suggestions);
        response.setRecommendedSkillsToLearn(recommendedSkills);
        response.setAiExecutiveSummary(generateSummary(breakdown, data));

        return response;
    }

    private List<String> suggestSkillsBasedOnProfile(Skills skills, List<Project> projects) {
        Set<String> existing = new HashSet<>();
        if (skills != null) {
            if (skills.getProgrammingLanguages() != null) skills.getProgrammingLanguages().forEach(x -> existing.add(x.toLowerCase().trim()));
            if (skills.getTechnicalSkills() != null) skills.getTechnicalSkills().forEach(x -> existing.add(x.toLowerCase().trim()));
            if (skills.getToolsAndTechnologies() != null) skills.getToolsAndTechnologies().forEach(x -> existing.add(x.toLowerCase().trim()));
        }

        List<String> pool = Arrays.asList(
                "Docker & Containerization",
                "Spring Boot REST APIs",
                "PostgreSQL / MySQL",
                "Git & GitHub Workflows",
                "Microservices Architecture",
                "JUnit 5 & Mockito Testing",
                "React & TypeScript",
                "Redis Caching",
                "AWS Cloud Fundamentals (S3, EC2)",
                "CI/CD with GitHub Actions"
        );

        List<String> result = new ArrayList<>();
        for (String skill : pool) {
            String check = skill.toLowerCase();
            boolean match = false;
            for (String e : existing) {
                if (check.contains(e) || e.contains(check)) {
                    match = true;
                    break;
                }
            }
            if (!match) {
                result.add(skill);
            }
            if (result.size() >= 5) break;
        }
        return result;
    }

    private String generateSummary(ScoreBreakdown b, ResumeData d) {
        String name = d.getPersonalInfo() != null && d.getPersonalInfo().getFullName() != null
                ? d.getPersonalInfo().getFullName()
                : "Candidate";

        if (b.getTotalScore() >= 80.0) {
            return name + "'s resume demonstrates standout engineering depth with strong projects, solid technical competencies, and high ATS readiness. Polishing metric-driven bullets will maximize interview callbacks.";
        } else if (b.getTotalScore() >= 60.0) {
            return name + " has a competitive foundation. Scoring can be elevated above 80 by detailing quantifiable project outcomes, expanding industry tools, and acquiring a recognized certification.";
        } else if (b.getTotalScore() >= 40.0) {
            return name + "'s resume needs strategic enrichment. Focus on building 2 substantial technical projects, specifying exact tech stacks, and providing complete contact and academic milestones.";
        } else {
            return "Resume requires fundamental restructuring. Complete all core sections including project descriptions, programming languages, and educational credentials to pass initial ATS screens.";
        }
    }
}
