package com.resumepro.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AtsScoringService {

    private static final List<String> SKILL_TAXONOMY = Arrays.asList(
            "java", "python", "javascript", "typescript", "c++", "c#", "go", "sql", "nosql",
            "spring boot", "spring", "hibernate", "jpa", "maven", "gradle", "node.js", "express",
            "react", "next.js", "angular", "vue", "postgresql", "mysql", "mongodb", "redis",
            "aws", "azure", "gcp", "docker", "kubernetes", "ci/cd", "git", "github",
            "microservices", "rest api", "graphql", "junit", "mockito", "html5", "css3",
            "tailwind css", "machine learning", "deep learning", "pandas", "numpy", "tableau", "power bi"
    );

    public String extractTextFromFile(MultipartFile file) throws IOException {
        String name = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        if (name.endsWith(".pdf")) {
            try (PDDocument document = Loader.loadPDF(file.getBytes())) {
                PDFTextStripper stripper = new PDFTextStripper();
                return stripper.getText(document);
            }
        } else if (name.endsWith(".docx")) {
            try (XWPFDocument doc = new XWPFDocument(file.getInputStream());
                 XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) {
                return extractor.getText();
            }
        } else if (name.endsWith(".txt")) {
            return new String(file.getBytes(), StandardCharsets.UTF_8);
        }
        throw new IllegalArgumentException("Unsupported file format. Please upload PDF or DOCX.");
    }

    public Map<String, Object> evaluateAtsScore(String extractedText, String jobDescription, String fileName) {
        String cleanText = extractedText != null ? extractedText.trim() : "";
        String resumeLower = cleanText.toLowerCase();
        String jdClean = jobDescription != null ? jobDescription.trim() : "";
        boolean hasJd = jdClean.length() >= 20;

        int wordCount = cleanText.isEmpty() ? 0 : cleanText.split("\\s+").length;

        List<String> matchedKeywords = new ArrayList<>();
        List<String> missingKeywords = new ArrayList<>();
        List<String> relevantSkillsFound = new ArrayList<>();
        List<String> missingSkillsRequired = new ArrayList<>();

        List<Map<String, Object>> criteria = new ArrayList<>();

        if (hasJd) {
            String jdLower = jdClean.toLowerCase();
            List<String> jdSkills = extractSkills(jdLower);
            for (String sk : jdSkills) {
                if (containsTerm(resumeLower, sk)) relevantSkillsFound.add(sk);
                else missingSkillsRequired.add(sk);
            }

            List<String> jdTokens = extractKeywords(jdLower);
            for (String kw : jdTokens) {
                if (containsTerm(resumeLower, kw)) matchedKeywords.add(kw);
                else missingKeywords.add(kw);
            }

            double kwRatio = jdTokens.isEmpty() ? 0 : (double) matchedKeywords.size() / jdTokens.size();
            double kwScore = Math.min(25.0, Math.round(kwRatio * 28.0 * 2) / 2.0);
            criteria.add(criterion("keyword_matching", "Job Description & Keyword Matching", kwScore, 25));

            double skillScore = jdSkills.isEmpty() ? 10.0 : Math.min(20.0, Math.round(((double) relevantSkillsFound.size() / jdSkills.size()) * 21.0 * 2) / 2.0);
            criteria.add(criterion("technical_skills", "Technical Skills Matching", skillScore, 20));
        } else {
            List<String> resumeSkills = extractSkills(resumeLower);
            relevantSkillsFound.addAll(resumeSkills);
            double skillScore = Math.min(25.0, Math.round(((double) resumeSkills.size() / 12.0) * 25.0 * 2) / 2.0);
            criteria.add(criterion("skill_breadth", "Technical & Domain Skill Breadth", skillScore, 25));
            criteria.add(criterion("impact_verbs", "Action Verbs & Quantified Impact", countImpactScore(cleanText), 20));
        }

        double projScore = (resumeLower.contains("project") ? 8.0 : 2.0) + (wordCount > 250 ? 7.0 : 3.0);
        criteria.add(criterion("projects_relevance", "Relevant Projects & Experience", Math.min(15.0, projScore), 15));

        double eduScore = (resumeLower.contains("education") ? 4.0 : 0.0) + (Pattern.compile("\\b(b\\.tech|bachelor|master|b\\.sc|m\\.sc|degree)\\b").matcher(resumeLower).find() ? 6.0 : 2.0);
        criteria.add(criterion("education", "Education & Qualifications", Math.min(10.0, eduScore), 10));

        double fmtScore = (wordCount >= 250 && wordCount <= 1050 ? 6.0 : 3.0) + (cleanText.contains("\n") ? 4.0 : 1.0);
        criteria.add(criterion("formatting", "Resume Formatting & Readability", Math.min(10.0, fmtScore), 10));

        double expScore = resumeLower.contains("experience") || resumeLower.contains("internship") ? 8.0 : 3.0;
        criteria.add(criterion("work_experience", "Work Experience / Internship Relevance", Math.min(10.0, expScore), 10));

        double certScore = resumeLower.contains("certif") || resumeLower.contains("award") ? 5.0 : 0.0;
        criteria.add(criterion("certifications", "Certifications & Achievements", certScore, 5));

        boolean hasEmail = Pattern.compile("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}").matcher(cleanText).find();
        boolean hasPhone = Pattern.compile("\\d{7,}").matcher(cleanText.replaceAll("[\\s()-]", "")).find();
        double contactScore = (hasEmail ? 2.0 : 0.0) + (hasPhone ? 2.0 : 0.0) + (resumeLower.contains("linkedin") ? 1.0 : 0.0);
        criteria.add(criterion("contact_structure", "Contact Information & Resume Structure", Math.min(5.0, contactScore), 5));

        double total = criteria.stream().mapToDouble(c -> ((Number) c.get("score")).doubleValue()).sum();
        int overallScore = (int) Math.min(100, Math.round(total));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("mode", hasJd ? "ats-jd" : "general-quality");
        result.put("fileName", fileName);
        result.put("wordCount", wordCount);
        result.put("overallScore", overallScore);
        result.put("interpretation", getInterpretation(overallScore));
        result.put("criteria", criteria);
        result.put("matchedKeywords", matchedKeywords);
        result.put("missingKeywords", missingKeywords);
        result.put("relevantSkillsFound", relevantSkillsFound);
        result.put("missingSkillsRequired", missingSkillsRequired);
        result.put("disclaimer", "Estimated ATS compatibility score based on extracted resume text. Not an official company ATS score.");
        return result;
    }

    private Map<String, Object> criterion(String key, String label, double score, int max) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("key", key);
        map.put("label", label);
        map.put("score", score);
        map.put("maxScore", max);
        return map;
    }

    private String getInterpretation(int score) {
        if (score >= 90) return "Excellent Match";
        if (score >= 80) return "Very Good";
        if (score >= 70) return "Good";
        if (score >= 60) return "Needs Improvement";
        return "Requires Major Improvements";
    }

    private boolean containsTerm(String textLower, String term) {
        String regex = "(?<![a-z0-9_+#])" + Pattern.quote(term.toLowerCase()) + "(?![a-z0-9_+#]|\\.[a-z0-9])";
        return Pattern.compile(regex).matcher(textLower).find();
    }

    private List<String> extractSkills(String textLower) {
        List<String> found = new ArrayList<>();
        for (String skill : SKILL_TAXONOMY) {
            if (containsTerm(textLower, skill)) found.add(skill);
        }
        return found;
    }

    private List<String> extractKeywords(String jdLower) {
        Set<String> tokens = new LinkedHashSet<>(extractSkills(jdLower));
        Matcher m = Pattern.compile("\\b[a-z]{4,}\\b").matcher(jdLower);
        Set<String> stop = Set.of("with", "that", "this", "from", "have", "will", "your", "team", "work", "experience", "skills", "required", "ability");
        while (m.find() && tokens.size() < 25) {
            String w = m.group();
            if (!stop.contains(w)) tokens.add(w);
        }
        return new ArrayList<>(tokens);
    }

    private double countImpactScore(String text) {
        int digits = text.replaceAll("[^0-9]", "").length();
        return digits >= 6 ? 16.0 : 8.0;
    }
}
