package com.resumepro.model;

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
    private String disclaimer = "This score is an estimated evaluation based on standard ATS parsing criteria and engineering resume best practices. It is not an absolute employer guarantee.";

    public AnalysisResponse() {}

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public ScoreBreakdown getScoreBreakdown() { return scoreBreakdown; }
    public void setScoreBreakdown(ScoreBreakdown scoreBreakdown) { this.scoreBreakdown = scoreBreakdown; }

    public List<String> getStrengths() { return strengths; }
    public void setStrengths(List<String> strengths) { this.strengths = strengths; }

    public List<String> getMissingInformation() { return missingInformation; }
    public void setMissingInformation(List<String> missingInformation) { this.missingInformation = missingInformation; }

    public List<String> getWeakPoints() { return weakPoints; }
    public void setWeakPoints(List<String> weakPoints) { this.weakPoints = weakPoints; }

    public List<String> getPersonalizedSuggestions() { return personalizedSuggestions; }
    public void setPersonalizedSuggestions(List<String> personalizedSuggestions) { this.personalizedSuggestions = personalizedSuggestions; }

    public List<String> getRecommendedSkillsToLearn() { return recommendedSkillsToLearn; }
    public void setRecommendedSkillsToLearn(List<String> recommendedSkillsToLearn) { this.recommendedSkillsToLearn = recommendedSkillsToLearn; }

    public String getAiExecutiveSummary() { return aiExecutiveSummary; }
    public void setAiExecutiveSummary(String aiExecutiveSummary) { this.aiExecutiveSummary = aiExecutiveSummary; }

    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
}
