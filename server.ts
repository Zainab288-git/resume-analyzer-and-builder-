import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import multer from 'multer';
import mammoth from 'mammoth';
import { extractText, getDocumentProxy } from 'unpdf';
import { analyzeAtsResume, analyzeManualResume } from './src/services/atsScoringEngine';

dotenv.config();

// Strip sensitive PII (emails, phones, URLs, candidate name, city/state) before sending text to Gemini AI
function redactPii(
  rawText: string,
  personalInfo?: { fullName?: string; email?: string; phone?: string; city?: string; state?: string; linkedInUrl?: string; gitHubUrl?: string; portfolioUrl?: string }
): string {
  let sanitized = rawText || '';

  // Remove explicit personal identifiers if known
  if (personalInfo) {
    const exactTokens = [
      personalInfo.fullName,
      personalInfo.email,
      personalInfo.phone,
      personalInfo.city,
      personalInfo.state,
      personalInfo.linkedInUrl,
      personalInfo.gitHubUrl,
      personalInfo.portfolioUrl,
    ]
      .map(v => (v || '').trim())
      .filter(v => v.length >= 3);

    for (const token of exactTokens) {
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      sanitized = sanitized.replace(new RegExp(escaped, 'gi'), '[REDACTED]');
    }
  }

  // Regex scrub for emails, phone numbers, and profile/web URLs
  sanitized = sanitized
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL_REDACTED]')
    .replace(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4}/g, '[PHONE_REDACTED]')
    .replace(/https?:\/\/[^\s)\]]+/gi, '[URL_REDACTED]')
    .replace(/\b(?:www\.)?(?:linkedin|github)\.com\/[^\s)\]]+/gi, '[PROFILE_LINK_REDACTED]');

  return sanitized;
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '5mb' }));

// Memory-only upload handler (5MB limit, PDF & DOCX only)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Initialize Google GenAI with recommended telemetry
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Java Parity Scoring Engine
function calculateResumeScoreBackend(data: any) {
  const strengths: string[] = [];
  const missingInfo: string[] = [];
  const weakPoints: string[] = [];
  const suggestions: string[] = [];

  const EMAIL_REGEX = /^[A-Za-z0-9+_.-]+@(.+)$/;
  const ACTION_VERBS = [
    'built', 'developed', 'created', 'designed', 'engineered', 'implemented', 'optimized',
    'spearheaded', 'orchestrated', 'automated', 'enhanced', 'resolved', 'collaborated'
  ];

  // 1. Personal Information (10 Marks)
  let pScore = 0;
  const p = data.personalInfo || {};
  if (p.fullName && p.fullName.trim()) pScore += 2; else missingInfo.push('Full Name is missing');
  if (p.email && EMAIL_REGEX.test(p.email.trim())) pScore += 2; else missingInfo.push('Valid email is missing');
  if (p.phone && p.phone.trim().length >= 7) pScore += 2; else missingInfo.push('Phone number is missing');
  if (p.city && p.city.trim()) pScore += 1; else missingInfo.push('City is missing');
  if (p.linkedInUrl && p.linkedInUrl.toLowerCase().includes('linkedin.com')) {
    pScore += 2;
    strengths.push('LinkedIn profile included for recruiter verification.');
  } else {
    weakPoints.push('No LinkedIn profile provided.');
    suggestions.push('Add your customized LinkedIn URL (e.g. linkedin.com/in/yourname).');
  }
  if (p.gitHubUrl && p.gitHubUrl.toLowerCase().includes('github.com')) {
    pScore += 1;
    strengths.push('GitHub profile included to showcase active code repositories.');
  } else {
    suggestions.push('Include a GitHub profile link for hiring managers to inspect your repositories.');
  }
  const personalInfoScore = Math.min(10, pScore);

  // 2. Education (15 Marks)
  let eduScore = 0;
  const edu = (Array.isArray(data.educations) && data.educations.length > 0 ? data.educations[0] : data.education) || {};
  if (edu.collegeName && edu.collegeName.trim()) eduScore += 3; else missingInfo.push('College name is missing');
  if (edu.degree && edu.degree.trim()) eduScore += 2;
  if (edu.branch && edu.branch.trim()) eduScore += 2;
  const gradOrTimeline = edu.graduationYear || edu.semesterOrGradYear || edu.endYear;
  if (gradOrTimeline && gradOrTimeline.trim()) eduScore += 3; else missingInfo.push('Graduation year is missing');
  if (edu.score && edu.score.trim()) {
    eduScore += 5;
    strengths.push(`Academic score clearly specified: ${edu.score}`);
  } else {
    weakPoints.push('Academic score (CGPA/Percentage) missing.');
    suggestions.push('Mention your CGPA or percentage to demonstrate academic diligence.');
  }
  const educationScore = Math.min(15, eduScore);

  // 3. Technical Skills (20 Marks)
  let skillScore = 0;
  const s = data.skills || {};
  const progCount = s.programmingLanguages?.length || 0;
  const techCount =
    (s.technicalSkills?.length || 0) +
    (s.frameworks?.length || 0) +
    (s.databases?.length || 0) +
    (s.cloudPlatforms?.length || 0);
  const toolCount = s.toolsAndTechnologies?.length || 0;
  const softCount = (s.softSkills?.length || 0) + (s.otherSkills?.length || 0);

  if (progCount >= 3) {
    skillScore += 6;
    strengths.push(`Solid programming foundation with ${progCount} languages.`);
  } else if (progCount >= 1) {
    skillScore += 3 + progCount;
  } else {
    missingInfo.push('No primary programming languages listed (e.g. Java, Python, C++).');
  }

  if (techCount >= 4) {
    skillScore += 6;
    strengths.push(`Diverse technical stack (${techCount} frameworks/tools).`);
  } else if (techCount >= 1) {
    skillScore += techCount * 1.5;
  } else {
    weakPoints.push('Technical frameworks and libraries are sparse.');
    suggestions.push('Add key frameworks such as Spring Boot, React, REST APIs, and SQL.');
  }

  if (toolCount >= 3) {
    skillScore += 4;
    strengths.push('Demonstrated proficiency in developer tools (Git, Docker, Postman).');
  } else if (toolCount >= 1) {
    skillScore += toolCount * 1.3;
  }

  if (softCount >= 3) {
    skillScore += 4;
  } else if (softCount >= 1) {
    skillScore += softCount * 1.3;
  }
  const technicalSkillsScore = Math.min(20, Math.round(skillScore * 10) / 10);

  // 4. Projects (20 Marks)
  let projScore = 0;
  const projects = data.projects || [];
  if (projects.length >= 2) {
    projScore += 8;
    strengths.push(`Strong portfolio containing ${projects.length} technical projects.`);
  } else if (projects.length === 1) {
    projScore += 4;
    weakPoints.push('Only 1 project listed; add at least 2 full projects.');
    suggestions.push('Add at least 2 comprehensive projects demonstrating backend and database integration.');
  } else {
    missingInfo.push('No projects listed. Projects are essential for software fresher hiring!');
  }

  let hasTech = false, hasDesc = false, hasLink = false;
  for (const pr of projects) {
    if (pr.technologies && pr.technologies.length > 0) hasTech = true;
    if (pr.description && pr.description.trim().length > 50) hasDesc = true;
    if (pr.projectLink && pr.projectLink.trim().length > 0) hasLink = true;
  }
  if (hasTech) projScore += 6;
  if (hasDesc) projScore += 4;
  if (hasLink) projScore += 2;
  const projectsScore = Math.min(20, Math.round(projScore * 10) / 10);

  // 5. Experience (15 Marks) - Fresher Friendly
  let expScore = 0;
  const experiences = data.experiences || [];
  if (experiences.length > 0) {
    expScore = Math.min(15, 5 + experiences.length * 5);
    strengths.push('Documented internship or corporate work experience.');
  } else if (data.fresher) {
    // Fresher fairness: reallocate based on projects and academics
    const bonus = (projectsScore >= 14 ? 8 : 4) + (progCount + techCount >= 6 ? 5 : 2) + 2;
    expScore = Math.min(15, bonus);
    strengths.push('Fresher fairness mode active: Evaluated based on academic and project rigor.');
  } else {
    weakPoints.push('No corporate work experience or internships.');
  }
  const experienceScore = Math.min(15, Math.round(expScore * 10) / 10);

  // 6. Certifications (10 Marks)
  let certScore = 0;
  const certs = data.certifications || [];
  if (certs.length >= 2) {
    certScore = 10;
    strengths.push(`Multiple verified certifications (${certs.length}).`);
  } else if (certs.length === 1) {
    certScore = 7;
    strengths.push(`Industry certification listed: ${certs[0].name}`);
  } else if (data.fresher) {
    certScore = 4;
    suggestions.push('Earn an industry credential such as AWS Certified Cloud Practitioner or Oracle Java SE.');
  }
  const certificationsScore = Math.min(10, certScore);

  // 7. Presentation (10 Marks)
  let presScore = 5;
  if (p.summary && p.summary.trim().length > 30) {
    presScore += 3;
    strengths.push('Professional summary included.');
  }
  let actionVerbCount = 0;
  let allText = '';
  for (const pr of projects) allText += ' ' + (pr.description || '');
  for (const ex of experiences) allText += ' ' + (ex.description || '');
  for (const v of ACTION_VERBS) {
    if (allText.toLowerCase().includes(v)) actionVerbCount++;
  }
  if (actionVerbCount >= 3) presScore += 2;
  const presentationScore = Math.min(10, presScore);

  const rawTotal = personalInfoScore + educationScore + technicalSkillsScore + projectsScore + experienceScore + certificationsScore + presentationScore;
  const totalScore = Math.min(100, Math.round(rawTotal * 10) / 10);

  let performanceTier: 'Excellent' | 'Good' | 'Needs Improvement' | 'Poor';
  if (totalScore >= 80) performanceTier = 'Excellent';
  else if (totalScore >= 60) performanceTier = 'Good';
  else if (totalScore >= 40) performanceTier = 'Needs Improvement';
  else performanceTier = 'Poor';

  const atsCompatibilityScore = Math.min(97, Math.round(52 + totalScore * 0.45));

  const candidateName = p.fullName || 'Candidate';
  let aiExecutiveSummary = '';
  if (totalScore >= 80) {
    aiExecutiveSummary = `${candidateName}'s profile shows exceptional engineering readiness. Solid core fundamentals and strong technical projects will attract recruiter attention.`;
  } else if (totalScore >= 60) {
    aiExecutiveSummary = `${candidateName} has a competitive profile with good foundational credentials. Elevate project descriptions and add relevant developer tools to push score above 80.`;
  } else if (totalScore >= 40) {
    aiExecutiveSummary = `${candidateName}'s resume requires targeted improvements. Flesh out project descriptions with quantifiable metrics and complete missing contact fields.`;
  } else {
    aiExecutiveSummary = `Resume requires significant enhancement. Complete essential academic, technical, and project credentials to pass initial recruiter filters.`;
  }

  return {
    scoreBreakdown: {
      personalInfoScore,
      personalInfoMax: 10,
      educationScore,
      educationMax: 15,
      technicalSkillsScore,
      technicalSkillsMax: 20,
      projectsScore,
      projectsMax: 20,
      experienceScore,
      experienceMax: 15,
      certificationsScore,
      certificationsMax: 10,
      presentationScore,
      presentationMax: 10,
      totalScore,
      atsCompatibilityScore,
      performanceTier,
    },
    strengths,
    missingInformation: missingInfo,
    weakPoints,
    personalizedSuggestions: suggestions,
    recommendedSkillsToLearn: ['Docker & Containerization', 'Spring Boot REST APIs', 'PostgreSQL', 'Git & GitHub Workflows', 'React & TypeScript'],
    aiExecutiveSummary,
    disclaimer: 'This score is an estimated evaluation based on standard ATS parameters and industry hiring benchmarks, not a guaranteed employer score.'
  };
}

// REST API: Analyze Resume
app.post('/api/resume/analyze', async (req, res) => {
  try {
    const resumeData = req.body;
    const baseResult = calculateResumeScoreBackend(resumeData);

    // If Gemini AI is configured, augment with PII-redacted AI suggestions
    if (ai) {
      try {
        const eduPrimary = (Array.isArray(resumeData.educations) && resumeData.educations[0]) || resumeData.education || {};
        const sanitizedProjects = redactPii(
          (resumeData.projects || []).map((p: any) => `${p.title}: ${p.description}`).join(' | '),
          resumeData.personalInfo
        );
        const prompt = `You are an elite technical recruiter and software engineering resume expert.
Review this anonymized candidate profile:
Target Role: ${resumeData.targetRole || 'Software Engineer'}
Education: ${eduPrimary.degree || ''} in ${eduPrimary.branch || ''}, Score: ${eduPrimary.score || ''}
Languages: ${(resumeData.skills?.programmingLanguages || []).join(', ')}
Frameworks/Technical: ${[...(resumeData.skills?.frameworks || []), ...(resumeData.skills?.technicalSkills || [])].join(', ')}
Databases/Cloud: ${[...(resumeData.skills?.databases || []), ...(resumeData.skills?.cloudPlatforms || [])].join(', ')}
Projects: ${sanitizedProjects}

Provide 5 concise, actionable bullet points to improve their resume for top software engineering roles. Focus on action verbs, quantifiable metrics, and tech stacks. Return only 5 bullet lines starting with '-'.`;

        const geminiPromise = ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
        });
        const timeoutPromise = new Promise<any>((_, reject) =>
          setTimeout(() => reject(new Error('Gemini timeout')), 4000)
        );

        const response: any = await Promise.race([geminiPromise, timeoutPromise]);

        const text = response?.text || '';
        const lines = text
          .split('\n')
          .map((l: string) => l.trim().replace(/^[-*•\d.]+\s*/, ''))
          .filter((l: string) => l.length > 10);

        if (lines.length > 0) {
          baseResult.personalizedSuggestions = lines.slice(0, 5);
        }
      } catch (err) {
        console.warn('Gemini suggestion generation timed out or failed, serving rule-based suggestions');
      }
    }

    res.json({
      success: true,
      message: 'Resume analyzed successfully.',
      ...baseResult,
    });
  } catch (error: any) {
    console.error('Analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Server failed to analyze resume: ' + (error?.message || 'Unknown error'),
    });
  }
});

// REST API: Sample Fresher Resume Data
app.get('/api/resume/sample', (_req, res) => {
  res.json({
    personalInfo: {
      fullName: 'Aarav Sharma',
      email: 'aarav.sharma@example.com',
      phone: '+91 9876543210',
      city: 'Bengaluru',
      state: 'Karnataka',
      linkedInUrl: 'https://linkedin.com/in/aaravsharma-dev',
      gitHubUrl: 'https://github.com/aaravsharma-code',
      portfolioUrl: 'https://aaravsharma.dev',
      careerObjective: 'Seeking an entry-level Software Development Engineer role where I can apply backend systems, REST API design, and modern web development skills.',
      summary: 'Aspiring Full-Stack Software Engineer with strong problem-solving abilities, proficient in Java, Spring Boot, and modern web architectures.',
    },
    education: {
      id: 'edu-1',
      collegeName: 'National Institute of Technology (NIT)',
      degree: 'Bachelor of Technology (B.Tech)',
      branch: 'Computer Science and Engineering',
      graduationYear: '2025',
      semesterOrGradYear: '2025',
      startYear: '2021',
      endYear: '2025',
      score: '8.75 CGPA',
    },
    educations: [
      {
        id: 'edu-1',
        collegeName: 'National Institute of Technology (NIT)',
        degree: 'Bachelor of Technology (B.Tech)',
        branch: 'Computer Science and Engineering',
        graduationYear: '2025',
        semesterOrGradYear: '2025',
        startYear: '2021',
        endYear: '2025',
        score: '8.75 CGPA',
      },
    ],
    skills: {
      programmingLanguages: ['Java', 'JavaScript', 'TypeScript', 'Python', 'SQL'],
      frameworks: ['Spring Boot', 'React', 'Hibernate', 'Express'],
      technicalSkills: ['REST APIs', 'Data Structures', 'Algorithms', 'Microservices', 'Unit Testing'],
      databases: ['PostgreSQL', 'MySQL', 'Redis'],
      cloudPlatforms: ['AWS', 'Docker'],
      toolsAndTechnologies: ['Git', 'GitHub', 'Postman', 'Maven', 'JUnit', 'CI/CD'],
      otherSkills: ['Agile', 'System Design'],
      softSkills: ['Problem Solving', 'Communication', 'Teamwork'],
    },
    projects: [
      {
        id: '1',
        title: 'Cloud-Based Task Orchestrator',
        role: 'Backend Lead Developer',
        description: 'Engineered a distributed task queue system handling 1,500+ simulated concurrent events with Spring Boot and PostgreSQL, cutting API latency by 32%.',
        technologies: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker', 'Redis'],
        projectLink: 'https://github.com/aaravsharma-code/task-orchestrator',
        achievements: 'Reduced median job dispatch latency by 32% under load testing with JMeter.',
      },
      {
        id: '2',
        title: 'Real-Time E-Commerce Inventory Portal',
        role: 'Full-Stack Developer',
        description: 'Built an interactive inventory dashboard utilizing React and Spring Data JPA. Designed normalized database schemas and implemented JWT authentication for 500+ registered mock users.',
        technologies: ['React', 'TypeScript', 'Spring Boot', 'PostgreSQL', 'JWT'],
        projectLink: 'https://github.com/aaravsharma-code/ecommerce-portal',
        achievements: 'Achieved 88% backend unit test coverage using JUnit and Mockito.',
      },
      {
        id: '3',
        title: 'AlgoVisualizer Interactive Learning Tool',
        role: 'Solo Developer',
        description: "Developed a browser-based algorithmic visualizer illustrating Dijkstra's, BFS, DFS, and sorting algorithms for 250+ computer science students.",
        technologies: ['JavaScript', 'HTML5', 'CSS3'],
        projectLink: 'https://aaravsharma.dev/algo-visualizer',
        achievements: 'Adopted by campus DSA study club across 4 workshop sessions.',
      },
    ],
    experiences: [],
    certifications: [
      {
        id: '1',
        name: 'Oracle Certified Associate: Java SE Programmer',
        issuingOrganization: 'Oracle',
        year: '2024',
        completionDate: 'May 2024',
        credentialLink: 'https://education.oracle.com/verify',
      },
      {
        id: '2',
        name: 'AWS Certified Cloud Practitioner',
        issuingOrganization: 'Amazon Web Services',
        year: '2024',
        completionDate: 'Aug 2024',
        credentialLink: 'https://aws.amazon.com/verification',
      },
    ],
    achievementsAndActivities: {
      workshops: ['Cloud Native Microservices Bootcamp (2024)'],
      hackathons: ['Finalist at Smart India Hackathon — Automated Transit Routing'],
      competitions: ['Top 5% in LeetCode Biweekly Contest (1850+ rating)'],
      leadership: ['Technical Coordinator, Campus ACM Student Chapter'],
      volunteering: ['Mentored 30+ first-year students in Java & DSA'],
      other: [],
    },
    fresher: true,
    targetRole: 'Software Development Engineer (SDE I)',
  });
});

// REST API: Genuine ATS Resume Upload & Scoring Analyzer (PDF & DOCX)
app.post('/api/ats/analyze', upload.single('resumeFile'), async (req, res) => {
  try {
    const jobDescription = typeof req.body?.jobDescription === 'string' ? req.body.jobDescription : '';
    const manualResumeText = typeof req.body?.resumeText === 'string' ? req.body.resumeText : '';
    const file = req.file;

    let extractedText = '';
    let fileName = 'Pasted Resume Text';
    let fileType: 'pdf' | 'docx' | 'text' = 'text';

    if (file) {
      fileName = file.originalname || 'uploaded-resume';
      const lowerName = fileName.toLowerCase();
      const mime = (file.mimetype || '').toLowerCase();

      if (lowerName.endsWith('.pdf') || mime === 'application/pdf') {
        fileType = 'pdf';
        const uint8 = new Uint8Array(file.buffer);
        const pdf = await getDocumentProxy(uint8);
        const result = await extractText(pdf, { mergePages: true });
        extractedText = Array.isArray(result.text) ? result.text.join('\n') : (result.text || '');
      } else if (
        lowerName.endsWith('.docx') ||
        mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        fileType = 'docx';
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        extractedText = result.value || '';
      } else if (lowerName.endsWith('.txt') || mime === 'text/plain') {
        fileType = 'text';
        extractedText = file.buffer.toString('utf-8');
      } else {
        return res.status(400).json({
          success: false,
          message: 'Unsupported file format. Please upload a PDF (.pdf) or Word (.docx) resume.',
        });
      }
    } else if (manualResumeText.trim().length > 0) {
      extractedText = manualResumeText.trim();
      fileType = 'text';
    } else {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF/DOCX resume file or paste your resume content to analyze.',
      });
    }

    if (!extractedText || extractedText.trim().length < 15) {
      return res.status(422).json({
        success: false,
        message: 'Could not extract readable text from this file. If your PDF is a scanned image, please export a text-selectable PDF or DOCX.',
      });
    }

    // Run deterministic, content-accurate ATS scoring engine
    const atsResult = analyzeAtsResume(extractedText, jobDescription, fileName, fileType);

    // Grounded, PII-redacted Gemini AI suggestions (never alters deterministic numeric scores)
    if (ai) {
      try {
        const redactedResume = redactPii(extractedText.slice(0, 3500));
        const prompt = `You are a strict ATS resume coach. Ground your advice ONLY in the anonymized resume text and job description provided below. Do NOT invent skills the candidate did not list.

EXTRACTED RESUME TEXT (PII redacted, truncated):
${redactedResume}

${jobDescription.trim() ? `TARGET JOB DESCRIPTION (truncated):\n${jobDescription.slice(0, 2000)}` : 'NO JOB DESCRIPTION PROVIDED (General Resume Quality Review).'}

COMPUTED GAPS:
Missing Skills: ${atsResult.missingSkillsRequired.slice(0, 8).join(', ') || 'None identified'}
Missing Keywords: ${atsResult.missingKeywords.slice(0, 8).join(', ') || 'None identified'}
Formatting Diagnostics: ${atsResult.formattingIssues.join(' | ') || 'Good structure'}

Provide:
1) A 2-sentence objective summary of the resume's strengths and primary gaps.
2) 4 concrete, bulleted improvement recommendations starting with '- '.`;

        const geminiPromise = ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
        });
        const timeoutPromise = new Promise<any>((_, reject) =>
          setTimeout(() => reject(new Error('Gemini timeout')), 4500)
        );

        const response: any = await Promise.race([geminiPromise, timeoutPromise]);
        const aiText = response?.text || '';
        const lines = aiText.split('\n').map((l: string) => l.trim()).filter(Boolean);
        const bullets = lines
          .filter((l: string) => /^[-*•]\s+/.test(l))
          .map((l: string) => l.replace(/^[-*•]\s+/, '').trim())
          .filter((l: string) => l.length > 10);
        const summaryLines = lines.filter((l: string) => !/^[-*•]\s+/.test(l) && l.length > 20);

        if (summaryLines.length > 0) {
          atsResult.aiSummary = summaryLines.slice(0, 2).join(' ');
        }
        if (bullets.length >= 2) {
          atsResult.suggestions = bullets.slice(0, 5);
        }
      } catch {
        // Gracefully keep deterministic suggestions on timeout/error
      }
    }

    res.json(atsResult);
  } catch (error: any) {
    console.error('ATS analyze error:', error);
    res.status(500).json({
      success: false,
      message: error?.message || 'Failed to parse and analyze resume file.',
    });
  }
});

// REST API: Option B — Manual Builder Unified ATS Scoring (shares exact same scoring engine as Option A)
app.post('/api/ats/analyze-manual', async (req, res) => {
  try {
    const resumeData = req.body?.resumeData;
    const jobDescription = typeof req.body?.jobDescription === 'string' ? req.body.jobDescription : '';

    if (!resumeData || typeof resumeData !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Invalid manual resume payload.',
      });
    }

    const atsResult = analyzeManualResume(resumeData, jobDescription);

    // Optional PII-redacted Gemini coaching
    if (ai) {
      try {
        const redactedResume = redactPii(atsResult.extractedText.slice(0, 3500), resumeData.personalInfo);
        const prompt = `You are a strict ATS resume coach. Ground your advice ONLY in the anonymized resume text and job description provided below. Do NOT claim the candidate has skills they did not enter.

STRUCTURED RESUME CONTENT (PII redacted):
${redactedResume}

${jobDescription.trim() ? `TARGET JOB DESCRIPTION (truncated):\n${jobDescription.slice(0, 2000)}` : 'NO JOB DESCRIPTION PROVIDED (General Resume Quality Review).'}

COMPUTED GAPS:
Missing Skills: ${atsResult.missingSkillsRequired.slice(0, 8).join(', ') || 'None identified'}
Missing Keywords: ${atsResult.missingKeywords.slice(0, 8).join(', ') || 'None identified'}
Formatting Diagnostics: ${atsResult.formattingIssues.join(' | ') || 'Good structure'}

Provide:
1) A 2-sentence objective summary of the resume's strengths and primary gaps.
2) 4 concrete, bulleted improvement recommendations starting with '- '.`;

        const geminiPromise = ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
        });
        const timeoutPromise = new Promise<any>((_, reject) =>
          setTimeout(() => reject(new Error('Gemini timeout')), 4500)
        );

        const response: any = await Promise.race([geminiPromise, timeoutPromise]);
        const aiText = response?.text || '';
        const lines = aiText.split('\n').map((l: string) => l.trim()).filter(Boolean);
        const bullets = lines
          .filter((l: string) => /^[-*•]\s+/.test(l))
          .map((l: string) => l.replace(/^[-*•]\s+/, '').trim())
          .filter((l: string) => l.length > 10);
        const summaryLines = lines.filter((l: string) => !/^[-*•]\s+/.test(l) && l.length > 20);

        if (summaryLines.length > 0) {
          atsResult.aiSummary = summaryLines.slice(0, 2).join(' ');
        }
        if (bullets.length >= 2) {
          atsResult.suggestions = bullets.slice(0, 5);
        }
      } catch {
        // Keep deterministic suggestions on timeout/error
      }
    }

    res.json(atsResult);
  } catch (error: any) {
    console.error('Manual ATS analyze error:', error);
    res.status(500).json({
      success: false,
      message: error?.message || 'Failed to analyze manual resume profile.',
    });
  }
});

// REST API: Health
app.get('/api/resume/health', (_req, res) => {
  res.json({
    status: 'UP',
    backend: 'Express + Spring Boot Parity Engine',
    geminiEnabled: Boolean(process.env.GEMINI_API_KEY),
    port: PORT,
    timestamp: Date.now(),
  });
});

// Vite Middleware for development
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(process.cwd(), 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(process.cwd(), 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✨ ResumePro Server running on http://0.0.0.0:${PORT}`);
    console.log(`🤖 Gemini AI integration: ${process.env.GEMINI_API_KEY ? 'Active' : 'Disabled (Key missing)'}`);
  });
}

startServer();
