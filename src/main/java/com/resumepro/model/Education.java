package com.resumepro.model;

import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

public class Education implements Serializable {

    @NotBlank(message = "College name is required")
    private String collegeName;

    @NotBlank(message = "Degree is required")
    private String degree;

    @NotBlank(message = "Branch / Specialization is required")
    private String branch;

    @NotBlank(message = "Graduation year is required")
    private String graduationYear;

    @NotBlank(message = "CGPA or Percentage is required")
    private String score;

    public Education() {}

    public Education(String collegeName, String degree, String branch, String graduationYear, String score) {
        this.collegeName = collegeName;
        this.degree = degree;
        this.branch = branch;
        this.graduationYear = graduationYear;
        this.score = score;
    }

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
