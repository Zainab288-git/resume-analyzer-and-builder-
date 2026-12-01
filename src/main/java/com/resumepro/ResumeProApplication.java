package com.resumepro;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ResumeProApplication {

    public static void main(String[] args) {
        System.out.println("==================================================");
        System.out.println("🚀 Starting ResumePro AI Resume Analyzer...");
        System.out.println("🌐 Port: 8080 (http://localhost:8080)");
        System.out.println("==================================================");
        SpringApplication.run(ResumeProApplication.class, args);
    }
}
