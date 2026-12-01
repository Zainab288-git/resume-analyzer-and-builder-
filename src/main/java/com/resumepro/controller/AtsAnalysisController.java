package com.resumepro.controller;

import com.resumepro.service.AtsScoringService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/ats")
@CrossOrigin(origins = "*")
public class AtsAnalysisController {

    private final AtsScoringService atsScoringService;

    @Autowired
    public AtsAnalysisController(AtsScoringService atsScoringService) {
        this.atsScoringService = atsScoringService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<Map<String, Object>> analyzeUploadedResume(
            @RequestParam(value = "resumeFile", required = false) MultipartFile resumeFile,
            @RequestParam(value = "resumeText", required = false, defaultValue = "") String resumeText,
            @RequestParam(value = "jobDescription", required = false, defaultValue = "") String jobDescription
    ) {
        try {
            String extracted = resumeText;
            String fileName = "Pasted Resume";

            if (resumeFile != null && !resumeFile.isEmpty()) {
                fileName = resumeFile.getOriginalFilename();
                extracted = atsScoringService.extractTextFromFile(resumeFile);
            }

            if (extracted == null || extracted.trim().length() < 15) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "Could not extract readable text from the uploaded file."
                ));
            }

            return ResponseEntity.ok(atsScoringService.evaluateAtsScore(extracted, jobDescription, fileName));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of(
                    "success", false,
                    "message", "Failed to analyze resume: " + e.getMessage()
            ));
        }
    }
}
