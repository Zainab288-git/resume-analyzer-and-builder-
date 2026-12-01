package com.resumepro.model;

import java.io.Serializable;

public class Certification implements Serializable {

    private String name;
    private String issuingOrganization;
    private String year;

    public Certification() {}

    public Certification(String name, String issuingOrganization, String year) {
        this.name = name;
        this.issuingOrganization = issuingOrganization;
        this.year = year;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getIssuingOrganization() { return issuingOrganization; }
    public void setIssuingOrganization(String issuingOrganization) { this.issuingOrganization = issuingOrganization; }

    public String getYear() { return year; }
    public void setYear(String year) { this.year = year; }
}
