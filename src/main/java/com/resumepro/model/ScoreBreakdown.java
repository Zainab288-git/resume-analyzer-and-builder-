package com.resumepro.model;

import java.io.Serializable;

public class ScoreBreakdown implements Serializable {

    // Scoring system:
    // Personal Information: 10 marks
    // Education: 15 marks
    // Technical Skills: 20 marks
    // Projects: 20 marks
    // Internship / Experience: 15 marks
    // Certifications: 10 marks
    // Professional Presentation: 10 marks
    // Total = 100 marks

    private double personalInfoScore; // Max 10
    private double personalInfoMax = 10.0;

    private double educationScore;    // Max 15
    private double educationMax = 15.0;

    private double technicalSkillsScore; // Max 20
    private double technicalSkillsMax = 20.0;

    private double projectsScore;     // Max 20
    private double projectsMax = 20.0;

    private double experienceScore;   // Max 15
    private double experienceMax = 15.0;

    private double certificationsScore; // Max 10
    private double certificationsMax = 10.0;

    private double presentationScore; // Max 10
    private double presentationMax = 10.0;

    private double totalScore;        // Max 100
    private double atsCompatibilityScore; // 0-100%

    private String performanceTier;   // Excellent, Good, Needs Improvement, Poor

    public ScoreBreakdown() {}

    public double getPersonalInfoScore() { return personalInfoScore; }
    public void setPersonalInfoScore(double personalInfoScore) { this.personalInfoScore = personalInfoScore; }

    public double getPersonalInfoMax() { return personalInfoMax; }

    public double getEducationScore() { return educationScore; }
    public void setEducationScore(double educationScore) { this.educationScore = educationScore; }

    public double getEducationMax() { return educationMax; }

    public double getTechnicalSkillsScore() { return technicalSkillsScore; }
    public void setTechnicalSkillsScore(double technicalSkillsScore) { this.technicalSkillsScore = technicalSkillsScore; }

    public double getTechnicalSkillsMax() { return technicalSkillsMax; }

    public double getProjectsScore() { return projectsScore; }
    public void setProjectsScore(double projectsScore) { this.projectsScore = projectsScore; }

    public double getProjectsMax() { return projectsMax; }

    public double getExperienceScore() { return experienceScore; }
    public void setExperienceScore(double experienceScore) { this.experienceScore = experienceScore; }

    public double getExperienceMax() { return experienceMax; }

    public double getCertificationsScore() { return certificationsScore; }
    public void setCertificationsScore(double certificationsScore) { this.certificationsScore = certificationsScore; }

    public double getCertificationsMax() { return certificationsMax; }

    public double getPresentationScore() { return presentationScore; }
    public void setPresentationScore(double presentationScore) { this.presentationScore = presentationScore; }

    public double getPresentationMax() { return presentationMax; }

    public double getTotalScore() { return totalScore; }
    public void setTotalScore(double totalScore) { this.totalScore = totalScore; }

    public double getAtsCompatibilityScore() { return atsCompatibilityScore; }
    public void setAtsCompatibilityScore(double atsCompatibilityScore) { this.atsCompatibilityScore = atsCompatibilityScore; }

    public String getPerformanceTier() { return performanceTier; }
    public void setPerformanceTier(String performanceTier) { this.performanceTier = performanceTier; }
}
