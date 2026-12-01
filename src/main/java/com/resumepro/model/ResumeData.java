package com.resumepro.model;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class ResumeData implements Serializable {

    @NotNull(message = "Personal information is required")
    @Valid
    private PersonalInfo personalInfo = new PersonalInfo();

    @NotNull(message = "Education information is required")
    @Valid
    private Education education = new Education();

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
