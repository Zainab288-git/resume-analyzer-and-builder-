package com.resumepro.model;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class Skills implements Serializable {

    private List<String> programmingLanguages = new ArrayList<>();
    private List<String> technicalSkills = new ArrayList<>();
    private List<String> softSkills = new ArrayList<>();
    private List<String> toolsAndTechnologies = new ArrayList<>();

    public Skills() {}

    public Skills(List<String> programmingLanguages, List<String> technicalSkills, List<String> softSkills, List<String> toolsAndTechnologies) {
        this.programmingLanguages = programmingLanguages != null ? programmingLanguages : new ArrayList<>();
        this.technicalSkills = technicalSkills != null ? technicalSkills : new ArrayList<>();
        this.softSkills = softSkills != null ? softSkills : new ArrayList<>();
        this.toolsAndTechnologies = toolsAndTechnologies != null ? toolsAndTechnologies : new ArrayList<>();
    }

    public List<String> getProgrammingLanguages() { return programmingLanguages; }
    public void setProgrammingLanguages(List<String> programmingLanguages) { this.programmingLanguages = programmingLanguages; }

    public List<String> getTechnicalSkills() { return technicalSkills; }
    public void setTechnicalSkills(List<String> technicalSkills) { this.technicalSkills = technicalSkills; }

    public List<String> getSoftSkills() { return softSkills; }
    public void setSoftSkills(List<String> softSkills) { this.softSkills = softSkills; }

    public List<String> getToolsAndTechnologies() { return toolsAndTechnologies; }
    public void setToolsAndTechnologies(List<String> toolsAndTechnologies) { this.toolsAndTechnologies = toolsAndTechnologies; }

    public int getTotalSkillCount() {
        return (programmingLanguages != null ? programmingLanguages.size() : 0)
                + (technicalSkills != null ? technicalSkills.size() : 0)
                + (softSkills != null ? softSkills.size() : 0)
                + (toolsAndTechnologies != null ? toolsAndTechnologies.size() : 0);
    }
}
