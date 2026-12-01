package com.resumepro.model;

import java.io.Serializable;

public class Experience implements Serializable {

    private String companyName;
    private String jobRole;
    private String duration;
    private String description;

    public Experience() {}

    public Experience(String companyName, String jobRole, String duration, String description) {
        this.companyName = companyName;
        this.jobRole = jobRole;
        this.duration = duration;
        this.description = description;
    }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public String getJobRole() { return jobRole; }
    public void setJobRole(String jobRole) { this.jobRole = jobRole; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
