package com.resumepro.model;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class Project implements Serializable {

    private String title;
    private String description;
    private List<String> technologies = new ArrayList<>();
    private String projectLink;

    public Project() {}

    public Project(String title, String description, List<String> technologies, String projectLink) {
        this.title = title;
        this.description = description;
        this.technologies = technologies != null ? technologies : new ArrayList<>();
        this.projectLink = projectLink;
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public List<String> getTechnologies() { return technologies; }
    public void setTechnologies(List<String> technologies) { this.technologies = technologies; }

    public String getProjectLink() { return projectLink; }
    public void setProjectLink(String projectLink) { this.projectLink = projectLink; }
}
