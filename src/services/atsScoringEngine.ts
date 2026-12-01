import {
  AtsAnalysisResult,
  AtsCriterionScore,
  AtsDetectedContact,
  AtsSubMetrics,
  Education,
  ResumeData,
} from '../types/resume';

// Curated technical & domain skills taxonomy for accurate boundary-aware matching
const SKILL_TAXONOMY: string[] = [
  // Languages
  'java', 'python', 'javascript', 'typescript', 'c++', 'c#', 'golang', 'go', 'rust', 'kotlin',
  'swift', 'php', 'ruby', 'scala', 'r', 'sql', 'nosql', 'bash', 'shell', 'html', 'html5', 'css', 'css3',
  // Backend & Frameworks
  'spring boot', 'spring', 'hibernate', 'jpa', 'maven', 'gradle', 'node.js', 'express', 'nestjs',
  'django', 'flask', 'fastapi', '.net', 'asp.net', 'laravel', 'ruby on rails',
  // Frontend
  'react', 'react.js', 'next.js', 'angular', 'vue', 'vue.js', 'redux', 'tailwind css', 'tailwindcss',
  'bootstrap', 'sass', 'webpack', 'vite', 'jquery',
  // Databases & Caching
  'postgresql', 'postgres', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'oracle', 'sqlite',
  'dynamodb', 'cassandra', 'firebase', 'supabase', 'prisma', 'drizzle',
  // Cloud, DevOps & Architecture
  'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'terraform', 'ansible',
  'jenkins', 'github actions', 'ci/cd', 'linux', 'nginx', 'apache', 'microservices',
  'rest api', 'restful', 'graphql', 'grpc', 'kafka', 'rabbitmq', 'serverless', 'oauth', 'jwt',
  // Data, AI & Analytics
  'machine learning', 'deep learning', 'nlp', 'computer vision', 'tensorflow', 'pytorch',
  'scikit-learn', 'pandas', 'numpy', 'matplotlib', 'tableau', 'power bi', 'excel',
  'spark', 'hadoop', 'etl', 'data analysis', 'data science', 'llm', 'generative ai',
  // Testing & Tools
  'git', 'github', 'gitlab', 'bitbucket', 'junit', 'mockito', 'jest', 'cypress', 'playwright',
  'selenium', 'postman', 'swagger', 'openapi', 'jira', 'confluence', 'figma',
  // CS & Soft Engineering Concepts
  'data structures', 'algorithms', 'oop', 'object oriented', 'system design', 'agile', 'scrum',
  'tdd', 'unit testing', 'debugging', 'problem solving', 'communication', 'leadership', 'teamwork',
];

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'at', 'by', 'for', 'with',
  'about', 'against', 'between', 'into', 'through', 'during', 'before', 'after', 'above', 'below',
  'to', 'from', 'up', 'down', 'in', 'out', 'on', 'off', 'over', 'under', 'again', 'further',
  'once', 'here', 'there', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some',
  'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'can', 'will',
  'just', 'should', 'now', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'having', 'do', 'does', 'did', 'doing', 'would', 'could', 'ought', 'i', 'you', 'he', 'she', 'it',
  'we', 'they', 'them', 'their', 'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those',
  'am', 'as', 'of', 'until', 'while',
  // Job description boilerplate
  'job', 'description', 'role', 'position', 'candidate', 'candidates', 'responsibilities',
  'responsibility', 'requirements', 'requirement', 'qualifications', 'qualification', 'preferred',
  'required', 'must', 'plus', 'bonus', 'ability', 'abilities', 'strong', 'excellent', 'good',
  'great', 'work', 'working', 'team', 'teams', 'company', 'organization', 'looking', 'seeking',
  'join', 'apply', 'application', 'equal', 'opportunity', 'employer', 'benefits', 'salary',
  'compensation', 'location', 'remote', 'hybrid', 'onsite', 'full', 'time', 'part', 'years',
  'year', 'experience', 'knowledge', 'understanding', 'familiarity', 'proficiency', 'proficient',
  'including', 'include', 'across', 'within', 'using', 'used', 'based', 'related',
  'field', 'degree', 'bachelor', 'bachelors', 'master', 'masters', 'equivalent', 'proven',
  'track', 'record', 'demonstrated', 'skills', 'skill', 'technical', 'software', 'build', 'help',
  'make', 'ensure', 'support', 'collaborate', 'closely', 'stakeholders', 'various', 'multiple',
  'well', 'high', 'quality', 'new', 'existing', 'modern', 'best', 'practices', 'environment',
]);

const ACTION_VERBS = [
  'built', 'developed', 'engineered', 'designed', 'implemented', 'architected', 'created',
  'optimized', 'improved', 'automated', 'deployed', 'launched', 'integrated', 'refactored',
  'reduced', 'increased', 'accelerated', 'streamlined', 'led', 'mentored', 'managed',
  'delivered', 'tested', 'resolved', 'analyzed', 'configured', 'migrated', 'scaled',
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsTerm(textLower: string, term: string): boolean {
  const escaped = escapeRegExp(term.toLowerCase());
  // Boundary-aware check: handles trailing sentence periods (e.g. "React.") while avoiding "java" in "javascript"
  const pattern = new RegExp(`(?<![a-z0-9_+#])${escaped}(?![a-z0-9_+#]|\\.[a-z0-9])`, 'i');
  return pattern.test(textLower);
}

function extractSkillsFromText(textLower: string): string[] {
  const found: string[] = [];
  for (const skill of SKILL_TAXONOMY) {
    if (containsTerm(textLower, skill)) {
      if (skill === 'html' && found.includes('html5')) continue;
      if (skill === 'css' && found.includes('css3')) continue;
      if (skill === 'react.js' && found.includes('react')) continue;
      if (skill === 'vue.js' && found.includes('vue')) continue;
      if (skill === 'tailwindcss' && found.includes('tailwind css')) continue;
      if (skill === 'postgresql' && found.includes('postgres')) continue;
      if (skill === 'golang' && found.includes('go')) continue;
      if (skill === 'restful' && found.includes('rest api')) continue;
      found.push(skill);
    }
  }
  return Array.from(new Set(found));
}

function extractDomainKeywordsFromJD(jdText: string): string[] {
  const jdLower = jdText.toLowerCase();
  const jdSkills = extractSkillsFromText(jdLower);

  const rawTokens = jdLower
    .replace(/[^a-z0-9+.#/\-\s]/g, ' ')
    .split(/\s+/)
    .map(t => t.replace(/^[./-]+|[./-]+$/g, ''))
    .filter(t => t.length >= 3 && !STOPWORDS.has(t) && !/^\d+$/.test(t));

  const freq = new Map<string, number>();
  for (const token of rawTokens) {
    freq.set(token, (freq.get(token) || 0) + 1);
  }

  const extraKeywords = Array.from(freq.entries())
    .filter(([word]) => !jdSkills.includes(word))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([word]) => word);

  return Array.from(new Set([...jdSkills, ...extraKeywords])).slice(0, 35);
}

function detectContactInfo(rawText: string, structured?: ResumeData): AtsDetectedContact {
  const emailMatch = rawText.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  const phoneMatch = rawText.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4}/);
  const lower = rawText.toLowerCase();
  return {
    email: emailMatch ? emailMatch[0] : structured?.personalInfo?.email?.trim() || null,
    phone: phoneMatch ? phoneMatch[0].trim() : structured?.personalInfo?.phone?.trim() || null,
    linkedin: lower.includes('linkedin.com') || Boolean(structured?.personalInfo?.linkedInUrl?.trim()),
    github: lower.includes('github.com') || Boolean(structured?.personalInfo?.gitHubUrl?.trim()),
    portfolio:
      Boolean(structured?.personalInfo?.portfolioUrl?.trim()) ||
      /\bportfolio\b|https?:\/\/(?!(?:www\.)?(?:linkedin|github)\.com)/i.test(rawText),
  };
}

function detectSections(rawText: string): string[] {
  const lower = rawText.toLowerCase();
  const sections: string[] = [];
  if (/\b(summary|career objective|objective|profile|about me)\b/i.test(lower)) {
    sections.push('Summary / Objective');
  }
  if (/\b(education|academic|qualifications|university|degree)\b/i.test(lower)) {
    sections.push('Education');
  }
  if (/\b(skills|technical skills|technologies|core competencies|tech stack)\b/i.test(lower)) {
    sections.push('Skills');
  }
  if (/\b(projects|academic projects|personal projects|key projects)\b/i.test(lower)) {
    sections.push('Projects');
  }
  if (/\b(experience|work experience|employment|internship|internships|work history)\b/i.test(lower)) {
    sections.push('Experience / Internships');
  }
  if (/\b(certifications|certificates|achievements|activities|awards|honors|publications)\b/i.test(lower)) {
    sections.push('Certifications & Achievements');
  }
  return sections;
}

function roundHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

function getNormalizedEducations(data: ResumeData): Education[] {
  if (Array.isArray(data.educations) && data.educations.length > 0) {
    return data.educations.filter(
      e => e.collegeName?.trim() || e.degree?.trim() || e.branch?.trim()
    );
  }
  if (
    data.education &&
    (data.education.collegeName?.trim() || data.education.degree?.trim() || data.education.branch?.trim())
  ) {
    return [data.education];
  }
  return [];
}

function getAllStructuredSkills(data: ResumeData): string[] {
  const s = data.skills;
  if (!s) return [];
  return Array.from(
    new Set(
      [
        ...(s.programmingLanguages || []),
        ...(s.frameworks || []),
        ...(s.technicalSkills || []),
        ...(s.databases || []),
        ...(s.cloudPlatforms || []),
        ...(s.toolsAndTechnologies || []),
        ...(s.otherSkills || []),
        ...(s.softSkills || []),
      ]
        .map(x => x.trim())
        .filter(Boolean)
    )
  );
}

/**
 * Deterministic serializer converting manual builder ResumeData into clean, standard ATS plain text.
 * Strictly uses only user-provided fields—never invents or pads skills or bullets.
 */
export function buildResumeTextFromData(data: ResumeData): string {
  const lines: string[] = [];
  const p = data.personalInfo;

  if (p?.fullName?.trim()) lines.push(p.fullName.trim());
  if (data.targetRole?.trim()) lines.push(`Target Role: ${data.targetRole.trim()}`);

  const locationParts = [p?.city?.trim(), p?.state?.trim()].filter(Boolean);
  const contactParts = [
    p?.email?.trim(),
    p?.phone?.trim(),
    locationParts.join(', '),
    p?.linkedInUrl?.trim(),
    p?.gitHubUrl?.trim(),
    p?.portfolioUrl?.trim(),
  ].filter(Boolean);
  if (contactParts.length > 0) {
    lines.push(contactParts.join(' | '));
  }

  if (p?.careerObjective?.trim() || p?.summary?.trim()) {
    lines.push('', 'PROFESSIONAL SUMMARY');
    if (p.careerObjective?.trim()) {
      lines.push(`- Career Objective: ${p.careerObjective.trim()}`);
    }
    if (p.summary?.trim()) {
      lines.push(`- ${p.summary.trim()}`);
    }
  }

  const educations = getNormalizedEducations(data);
  if (educations.length > 0) {
    lines.push('', 'EDUCATION');
    for (const edu of educations) {
      const timeline =
        edu.startYear?.trim() || edu.endYear?.trim()
          ? `${edu.startYear?.trim() || ''}${edu.startYear && edu.endYear ? ' - ' : ''}${edu.endYear?.trim() || ''}`
          : edu.semesterOrGradYear?.trim() || edu.graduationYear?.trim() || '';
      const degreeLine = [edu.degree?.trim(), edu.branch?.trim()].filter(Boolean).join(' in ');
      lines.push(`- ${edu.collegeName?.trim() || 'Institution'}${degreeLine ? ` — ${degreeLine}` : ''}${timeline ? ` (${timeline})` : ''}${edu.score?.trim() ? ` | Score: ${edu.score.trim()}` : ''}`);
    }
  }

  const s = data.skills;
  const skillLines: string[] = [];
  if (s?.programmingLanguages?.length) skillLines.push(`- Programming Languages: ${s.programmingLanguages.join(', ')}`);
  if (s?.frameworks?.length) skillLines.push(`- Frameworks: ${s.frameworks.join(', ')}`);
  if (s?.technicalSkills?.length) skillLines.push(`- Core Technical Skills: ${s.technicalSkills.join(', ')}`);
  if (s?.databases?.length) skillLines.push(`- Databases: ${s.databases.join(', ')}`);
  if (s?.cloudPlatforms?.length) skillLines.push(`- Cloud Platforms: ${s.cloudPlatforms.join(', ')}`);
  if (s?.toolsAndTechnologies?.length) skillLines.push(`- Tools & Technologies: ${s.toolsAndTechnologies.join(', ')}`);
  if (s?.otherSkills?.length) skillLines.push(`- Other Relevant Skills: ${s.otherSkills.join(', ')}`);
  if (s?.softSkills?.length) skillLines.push(`- Soft Skills: ${s.softSkills.join(', ')}`);

  if (skillLines.length > 0) {
    lines.push('', 'TECHNICAL SKILLS', ...skillLines);
  }

  if (Array.isArray(data.projects) && data.projects.length > 0) {
    lines.push('', 'PROJECTS');
    for (const proj of data.projects) {
      if (!proj.title?.trim() && !proj.description?.trim()) continue;
      lines.push(
        `${proj.title?.trim() || 'Project'}${proj.role?.trim() ? ` (${proj.role.trim()})` : ''}${proj.projectLink?.trim() ? ` - ${proj.projectLink.trim()}` : ''}`
      );
      if (proj.technologies?.length) {
        lines.push(`- Technologies Used: ${proj.technologies.join(', ')}`);
      }
      if (proj.description?.trim()) {
        lines.push(`- ${proj.description.trim()}`);
      }
      if (proj.achievements?.trim()) {
        lines.push(`- Key Achievements: ${proj.achievements.trim()}`);
      }
    }
  }

  if (Array.isArray(data.experiences) && data.experiences.length > 0) {
    lines.push('', 'EXPERIENCE AND INTERNSHIPS');
    for (const exp of data.experiences) {
      if (!exp.companyName?.trim() && !exp.jobRole?.trim()) continue;
      lines.push(`${exp.jobRole?.trim() || 'Role'} | ${exp.companyName?.trim() || 'Company'}${exp.duration?.trim() ? ` (${exp.duration.trim()})` : ''}`);
      if (exp.description?.trim()) {
        lines.push(`- ${exp.description.trim()}`);
      }
      if (exp.achievements?.trim()) {
        lines.push(`- Achievements: ${exp.achievements.trim()}`);
      }
    }
  }

  if (Array.isArray(data.certifications) && data.certifications.length > 0) {
    lines.push('', 'CERTIFICATIONS');
    for (const cert of data.certifications) {
      if (!cert.name?.trim()) continue;
      const dateVal = cert.completionDate?.trim() || cert.year?.trim() || '';
      lines.push(
        `- ${cert.name.trim()}${cert.issuingOrganization?.trim() ? ` — ${cert.issuingOrganization.trim()}` : ''}${dateVal ? ` (${dateVal})` : ''}${cert.credentialLink?.trim() ? ` [${cert.credentialLink.trim()}]` : ''}`
      );
    }
  }

  const act = data.achievementsAndActivities;
  if (act) {
    const activityBullets: string[] = [];
    if (act.workshops?.length) activityBullets.push(`- Technical Workshops: ${act.workshops.join(', ')}`);
    if (act.hackathons?.length) activityBullets.push(`- Hackathons: ${act.hackathons.join(', ')}`);
    if (act.competitions?.length) activityBullets.push(`- Competitions: ${act.competitions.join(', ')}`);
    if (act.leadership?.length) activityBullets.push(`- Leadership Activities: ${act.leadership.join(', ')}`);
    if (act.volunteering?.length) activityBullets.push(`- Volunteering: ${act.volunteering.join(', ')}`);
    if (act.other?.length) activityBullets.push(`- Other Achievements: ${act.other.join(', ')}`);

    if (activityBullets.length > 0) {
      lines.push('', 'ACHIEVEMENTS AND ACTIVITIES', ...activityBullets);
    }
  }

  return lines.join('\n').trim();
}

export function analyzeManualResume(
  resumeData: ResumeData,
  jobDescription: string
): AtsAnalysisResult {
  const generatedText = buildResumeTextFromData(resumeData);
  const candidateLabel = resumeData.personalInfo?.fullName?.trim()
    ? `${resumeData.personalInfo.fullName.trim()} (Manual Builder)`
    : 'Manual Resume Builder Profile';

  return analyzeAtsResume(
    generatedText,
    jobDescription,
    candidateLabel,
    'manual-form',
    'manual',
    resumeData
  );
}

export function analyzeAtsResume(
  extractedText: string,
  jobDescription: string,
  fileName: string,
  fileType: 'pdf' | 'docx' | 'text' | 'manual-form',
  sourceMode: 'upload' | 'manual' = 'upload',
  structuredData?: ResumeData
): AtsAnalysisResult {
  const cleanText = (extractedText || '').replace(/\r\n/g, '\n').trim();
  const resumeLower = cleanText.toLowerCase();
  const jdClean = (jobDescription || '').trim();
  const hasJd = jdClean.length >= 20;

  const words = cleanText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lines = cleanText.split('\n').map(l => l.trim()).filter(Boolean);

  const detectedContact = detectContactInfo(cleanText, structuredData);
  const detectedSections = detectSections(cleanText);
  const extractedSkills = extractSkillsFromText(resumeLower);
  const structuredSkills = structuredData ? getAllStructuredSkills(structuredData) : [];
  const allResumeSkillsCombined = Array.from(
    new Set([
      ...extractedSkills,
      ...structuredSkills.map(s => s.toLowerCase()),
    ])
  );

  // Action verbs & quantifiable impact check
  const matchedActionVerbs = ACTION_VERBS.filter(v => containsTerm(resumeLower, v));
  const metricMatches =
    cleanText.match(/\b\d+(?:\.\d+)?%|\$\d+[kKmMbB]?|\b\d+\+\b|\b\d+x\b|\b\d{2,}\s*(?:users|records|requests|clients|students|ms|rps)\b/gi) || [];

  // Bullet usage & readability diagnostics
  const bulletLines = lines.filter(l => /^([•\-*▪◦]|\d+[.)])\s+/.test(l));
  const formattingIssues: string[] = [];
  const suggestions: string[] = [];
  const strengths: string[] = [];
  const weaknesses: string[] = [];

  if (wordCount < 120) {
    formattingIssues.push(`Resume content is short (${wordCount} words). Aim for 300–750 words so ATS has enough context.`);
  } else if (wordCount > 1300) {
    formattingIssues.push(`Resume is very dense (${wordCount} words). Condense to 1–2 crisp pages (400–850 words).`);
  }

  if (bulletLines.length < 3) {
    formattingIssues.push('Few structured bullet points detected. Use concise bullets to highlight project implementations and achievements.');
  }

  if (!detectedSections.includes('Education')) {
    formattingIssues.push('Missing clear "Education" section heading.');
  }
  if (!detectedSections.includes('Skills')) {
    formattingIssues.push('Missing dedicated "Skills" or "Technical Skills" section heading.');
  }
  if (!detectedSections.includes('Projects') && !detectedSections.includes('Experience / Internships')) {
    formattingIssues.push('Neither "Projects" nor "Experience" section heading was clearly detected.');
  }
  if (!detectedContact.email) {
    formattingIssues.push('No valid email address detected.');
  }
  if (!detectedContact.phone) {
    formattingIssues.push('No phone number detected.');
  }
  if (matchedActionVerbs.length < 3) {
    formattingIssues.push(`Low action-verb usage (${matchedActionVerbs.length} found). Open bullets with strong verbs like Engineered, Built, Optimized.`);
  }
  if (metricMatches.length === 0) {
    formattingIssues.push('No measurable impact metrics found (e.g., %, latency reductions, user counts, or dataset sizes).');
  }
  if (sourceMode === 'upload' && wordCount < 20) {
    formattingIssues.unshift('Very little readable text extracted. If your PDF is an image scan or graphic export, standard ATS software cannot parse it.');
  }

  let matchedKeywords: string[] = [];
  let missingKeywords: string[] = [];
  let relevantSkillsFound: string[] = [];
  let missingSkillsRequired: string[] = [];
  const criteria: AtsCriterionScore[] = [];

  // Education & Experience signals shared by both models
  const hasEdu = detectedSections.includes('Education');
  const hasDegree = /\b(b\.?tech|b\.?e\.?|bachelor|b\.?sc|bca|m\.?tech|m\.?e\.?|master|mca|m\.?sc|mba|ph\.?d|diploma)\b/i.test(cleanText);
  const hasMajor = /\b(computer science|information technology|software engineering|data science|artificial intelligence|electronics|electrical|mechanical|engineering|mathematics|statistics|cse|it)\b/i.test(cleanText);
  const hasGpa = /\b(cgpa|gpa|percentage|%|\d\.\d{1,2}\s*\/\s*(?:10|4))\b/i.test(cleanText);

  const hasProjSection = detectedSections.includes('Projects') || (structuredData?.projects?.length || 0) > 0;
  const hasExpSection = detectedSections.includes('Experience / Internships') || (structuredData?.experiences?.length || 0) > 0;
  const isFresherProfile = structuredData ? structuredData.fresher : !hasExpSection && hasProjSection;
  const projectCount = structuredData ? structuredData.projects.length : (hasProjSection ? Math.max(1, Math.min(3, Math.floor(bulletLines.length / 2))) : 0);
  const hasActivitiesOrCerts =
    detectedSections.includes('Certifications & Achievements') ||
    (structuredData?.certifications?.length || 0) > 0 ||
    /\b(hackathon|workshop|certified|certification|award|competition|leadership)\b/i.test(cleanText);

  if (hasJd) {
    // =========================================================================
    // JOB-SPECIFIC ATS SCORING MODEL (Exact 6 weighted criteria = 100%)
    // 1. Required Skills Match: 30%
    // 2. Relevant Keywords: 20%
    // 3. Project/Experience Relevance: 15%
    // 4. Resume Structure & Formatting: 15%
    // 5. Education Relevance: 10%
    // 6. Contact Information & Section Completeness: 10%
    // =========================================================================
    const jdLower = jdClean.toLowerCase();
    const jdSkills = extractSkillsFromText(jdLower);
    const jdKeywords = extractDomainKeywordsFromJD(jdClean);

    matchedKeywords = jdKeywords.filter(kw => containsTerm(resumeLower, kw));
    missingKeywords = jdKeywords.filter(kw => !containsTerm(resumeLower, kw));

    relevantSkillsFound = jdSkills.filter(sk => containsTerm(resumeLower, sk));
    missingSkillsRequired = jdSkills.filter(sk => !containsTerm(resumeLower, sk));

    // 1. Required Skills Match (30% = 30 marks)
    let skillsScore = 0;
    let skillsCalc = '';
    let skillsDetails = '';
    if (jdSkills.length > 0) {
      const ratio = relevantSkillsFound.length / jdSkills.length;
      skillsScore = roundHalf(Math.min(30, ratio * 30));
      skillsDetails = `Matched ${relevantSkillsFound.length} of ${jdSkills.length} technical/domain skills required by the job description.`;
      skillsCalc = `Matched ${relevantSkillsFound.length}/${jdSkills.length} required JD skills (${Math.round(ratio * 100)}%). Formula: (${relevantSkillsFound.length} ÷ ${jdSkills.length}) × 30 = ${skillsScore} / 30 marks.`;
    } else {
      const kwCoverage = jdKeywords.length > 0 ? matchedKeywords.length / jdKeywords.length : 0;
      const breadth = Math.min(1, allResumeSkillsCombined.length / 8);
      skillsScore = roundHalf(Math.min(30, (breadth * 0.5 + kwCoverage * 0.5) * 30));
      skillsDetails = `Job description listed minimal specific tool tags; evaluated ${allResumeSkillsCombined.length} verified resume skills plus domain overlap.`;
      skillsCalc = `Skill breadth (${Math.round(breadth * 100)}%) × 15 + JD alignment (${Math.round(kwCoverage * 100)}%) × 15 = ${skillsScore} / 30 marks.`;
    }
    const skillsPct = Math.round((skillsScore / 30) * 100);
    criteria.push({
      key: 'required_skills',
      label: 'Required Skills Match',
      score: skillsScore,
      maxScore: 30,
      weightPercent: 30,
      details: skillsDetails,
      calculationExplanation: skillsCalc,
      ...(skillsPct < 70 && {
        lowScoreReason: missingSkillsRequired.length > 0
          ? `Your resume is missing ${missingSkillsRequired.length} skill(s) explicitly requested in the job description: ${missingSkillsRequired.slice(0, 6).join(', ')}.`
          : 'Too few core technical skills match the target job requirements.',
        howToImprove: missingSkillsRequired.length > 0
          ? `Add genuine proficiency with ${missingSkillsRequired.slice(0, 5).join(', ')} into your Skills section and prove them inside project/internship bullets.`
          : 'Mirror the exact technical stack names listed in the job posting inside your Technical Skills and Projects sections.',
      }),
    });

    // 2. Relevant Keywords (20% = 20 marks)
    const kwRatio = jdKeywords.length > 0 ? matchedKeywords.length / jdKeywords.length : 0;
    const kwScore = roundHalf(Math.min(20, kwRatio * 20));
    const kwPct = Math.round((kwScore / 20) * 100);
    criteria.push({
      key: 'relevant_keywords',
      label: 'Relevant Keywords',
      score: kwScore,
      maxScore: 20,
      weightPercent: 20,
      details: jdKeywords.length > 0
        ? `Matched ${matchedKeywords.length} of ${jdKeywords.length} domain keywords extracted from the job description.`
        : 'Job description contained too few domain keywords.',
      calculationExplanation: jdKeywords.length > 0
        ? `Matched ${matchedKeywords.length}/${jdKeywords.length} JD domain keywords (${Math.round(kwRatio * 100)}%). Formula: (${matchedKeywords.length} ÷ ${jdKeywords.length}) × 20 = ${kwScore} / 20 marks.`
        : `Insufficient JD keywords to compute token ratio (${kwScore} / 20 marks).`,
      ...(kwPct < 70 && {
        lowScoreReason: `Only ${matchedKeywords.length} of ${jdKeywords.length} relevant job description keywords appeared in your resume text.`,
        howToImprove: missingKeywords.length > 0
          ? `Naturally integrate missing role terminology such as ${missingKeywords.slice(0, 6).join(', ')} into your summary, project descriptions, and experience bullets.`
          : 'Tailor your summary and project descriptions using the exact terminology from the target job posting.',
      }),
    });

    // 3. Project / Experience Relevance (15% = 15 marks) — Fresher-Fair!
    let projExpScore = 0;
    const calcParts: string[] = [];
    // Projects or Experience presence (5 marks)
    if (hasExpSection && hasProjSection) {
      projExpScore += 5;
      calcParts.push('Both Projects & Experience present (+5)');
    } else if (hasProjSection && (projectCount >= 2 || isFresherProfile)) {
      projExpScore += 5;
      calcParts.push('Strong academic/personal projects with fresher fairness (+5)');
    } else if (hasProjSection || hasExpSection) {
      projExpScore += 3;
      calcParts.push('Single project or experience block (+3)');
    } else {
      calcParts.push('No Projects or Experience section (+0)');
    }

    // Action verbs & achievements (4 marks)
    if (matchedActionVerbs.length >= 4) {
      projExpScore += 4;
      calcParts.push(`${matchedActionVerbs.length} action verbs (+4)`);
    } else if (matchedActionVerbs.length >= 2) {
      projExpScore += 2.5;
      calcParts.push(`${matchedActionVerbs.length} action verbs (+2.5)`);
    } else if (matchedActionVerbs.length === 1) {
      projExpScore += 1;
      calcParts.push('1 action verb (+1)');
    } else {
      calcParts.push('0 action verbs (+0)');
    }

    // Quantified metrics or extracurricular technical proof (3 marks)
    if (metricMatches.length >= 2) {
      projExpScore += 3;
      calcParts.push(`${metricMatches.length} quantified metrics (+3)`);
    } else if (metricMatches.length === 1 || hasActivitiesOrCerts) {
      projExpScore += 2;
      calcParts.push(metricMatches.length === 1 ? '1 quantified metric (+2)' : 'Technical activities/certs supporting projects (+2)');
    } else {
      calcParts.push('No quantified impact metrics (+0)');
    }

    // Role keyword alignment inside resume (3 marks)
    const relevanceBonus = roundHalf(Math.min(3, kwRatio * 3.5));
    projExpScore += relevanceBonus;
    calcParts.push(`JD role alignment (+${relevanceBonus})`);

    if (wordCount < 35) projExpScore = 0;
    projExpScore = roundHalf(Math.min(15, projExpScore));
    const projExpPct = Math.round((projExpScore / 15) * 100);
    criteria.push({
      key: 'project_experience_relevance',
      label: 'Project & Experience Relevance',
      score: projExpScore,
      maxScore: 15,
      weightPercent: 15,
      details: `${hasProjSection ? 'Projects verified' : 'No projects section'} · ${hasExpSection ? 'Experience verified' : isFresherProfile ? 'Fresher fairness applied (no corporate penalty)' : 'No experience listed'} · ${matchedActionVerbs.length} action verbs · ${metricMatches.length} metrics.`,
      calculationExplanation: `${calcParts.join(' + ')} = ${projExpScore} / 15 marks.`,
      ...(projExpPct < 70 && {
        lowScoreReason: !hasProjSection && !hasExpSection
          ? 'No Projects or Internships/Experience sections were found to validate hands-on execution.'
          : metricMatches.length === 0 || matchedActionVerbs.length < 3
          ? 'Descriptions lack strong engineering action verbs and measurable results.'
          : 'Projects/experience have limited keyword overlap with the target role.',
        howToImprove: 'Add 2–3 technical projects (or internships) using STAR bullets: Action Verb + Architecture/Tools + Measurable Outcome (e.g., "Reduced API latency by 30%"). Freshers are never penalized for lacking corporate jobs when projects are detailed.',
      }),
    });

    // 4. Resume Structure & Formatting (15% = 15 marks)
    let fmtScore = 0;
    const fmtParts: string[] = [];
    if (wordCount >= 250 && wordCount <= 1050) {
      fmtScore += 4.5;
      fmtParts.push(`Optimal length (${wordCount} words, +4.5)`);
    } else if (wordCount >= 120 && wordCount <= 1350) {
      fmtScore += 2.5;
      fmtParts.push(`Acceptable length (${wordCount} words, +2.5)`);
    } else {
      fmtParts.push(`Suboptimal length (${wordCount} words, +0)`);
    }

    if (bulletLines.length >= 6) {
      fmtScore += 4.5;
      fmtParts.push(`${bulletLines.length} structured bullets (+4.5)`);
    } else if (bulletLines.length >= 3) {
      fmtScore += 2.5;
      fmtParts.push(`${bulletLines.length} structured bullets (+2.5)`);
    } else {
      fmtParts.push(`Only ${bulletLines.length} bullet lines (+0.5)`);
      if (wordCount >= 40) fmtScore += 0.5;
    }

    if (detectedSections.length >= 4) {
      fmtScore += 4;
      fmtParts.push(`${detectedSections.length} standard headings (+4)`);
    } else if (detectedSections.length >= 2) {
      fmtScore += 2;
      fmtParts.push(`${detectedSections.length} standard headings (+2)`);
    } else {
      fmtParts.push('Missing standard ATS headings (+0)');
    }

    if (lines.length >= 12) {
      fmtScore += 2;
      fmtParts.push('Clear multi-line structure (+2)');
    }
    if (wordCount < 25) fmtScore = 0;
    fmtScore = roundHalf(Math.min(15, fmtScore));
    const fmtPct = Math.round((fmtScore / 15) * 100);
    criteria.push({
      key: 'structure_formatting',
      label: 'Resume Structure & Formatting',
      score: fmtScore,
      maxScore: 15,
      weightPercent: 15,
      details: `${wordCount} words · ${bulletLines.length} bullet lines · ${detectedSections.length} standard ATS section headings.`,
      calculationExplanation: `${fmtParts.join(' + ')} = ${fmtScore} / 15 marks.`,
      ...(fmtPct < 70 && {
        lowScoreReason: wordCount < 200
          ? `Resume text is too sparse (${wordCount} words) or formatted as unreadable graphics/tables.`
          : bulletLines.length < 4
          ? 'Paragraph walls instead of scannable bullet points lower ATS parser readability.'
          : 'Standard ATS section headings (Summary, Education, Technical Skills, Projects) are incomplete.',
        howToImprove: 'Use a clean single-column layout with uppercase standard headings, concise bullet points (- or •), and 350–750 total words.',
      }),
    });

    // 5. Education Relevance (10% = 10 marks)
    let eduScore = 0;
    const eduParts: string[] = [];
    if (hasEdu) { eduScore += 2.5; eduParts.push('Education heading (+2.5)'); }
    if (hasDegree) { eduScore += 3.5; eduParts.push('Degree credential (+3.5)'); }
    if (hasMajor) { eduScore += 2; eduParts.push('Relevant major/branch (+2)'); }
    if (hasGpa) { eduScore += 2; eduParts.push('CGPA/Percentage/Timeline (+2)'); }
    if (/\bph\.?d\b/i.test(jdLower) && !/\bph\.?d\b/i.test(resumeLower)) {
      eduScore = Math.max(2, eduScore - 3);
      eduParts.push('JD asks for PhD (-3)');
    } else if (/\bmaster'?s|m\.?tech|m\.?sc|mba\b/i.test(jdLower) && !/\b(master|m\.?tech|m\.?sc|mba|ph\.?d)\b/i.test(resumeLower)) {
      eduScore = Math.max(4, eduScore - 1.5);
      eduParts.push('JD mentions Master’s preference (-1.5)');
    }
    eduScore = roundHalf(Math.min(10, eduScore));
    const eduPct = Math.round((eduScore / 10) * 100);
    criteria.push({
      key: 'education_relevance',
      label: 'Education Relevance',
      score: eduScore,
      maxScore: 10,
      weightPercent: 10,
      details: `${hasDegree ? 'Degree identified' : 'Degree missing'}${hasMajor ? ' · Relevant discipline matched' : ''}${hasGpa ? ' · Score/CGPA included' : ''}.`,
      calculationExplanation: eduParts.length > 0
        ? `${eduParts.join(' + ')} = ${eduScore} / 10 marks.`
        : `No clear education credentials detected = 0 / 10 marks.`,
      ...(eduPct < 70 && {
        lowScoreReason: !hasDegree
          ? 'Standard degree name (e.g., B.Tech, B.Sc, Bachelor of Engineering) could not be clearly parsed.'
          : 'Missing branch/specialization, CGPA/percentage, or degree mismatch with JD qualification.',
        howToImprove: 'Include full degree title (e.g., Bachelor of Technology in Computer Science), institution name, graduation year, and CGPA/Percentage.',
      }),
    });

    // 6. Contact Information & Section Completeness (10% = 10 marks)
    let contactScore = 0;
    const contactParts: string[] = [];
    if (detectedContact.email) { contactScore += 2.5; contactParts.push('Email (+2.5)'); }
    if (detectedContact.phone) { contactScore += 2.5; contactParts.push('Phone (+2.5)'); }
    if (detectedContact.linkedin) { contactScore += 2; contactParts.push('LinkedIn (+2)'); }
    if (detectedContact.github || detectedContact.portfolio) { contactScore += 1.5; contactParts.push('GitHub/Portfolio (+1.5)'); }
    if (detectedSections.length >= 3) { contactScore += 1.5; contactParts.push('Core sections present (+1.5)'); }
    contactScore = roundHalf(Math.min(10, contactScore));
    const contactPct = Math.round((contactScore / 10) * 100);
    criteria.push({
      key: 'contact_completeness',
      label: 'Contact & Section Completeness',
      score: contactScore,
      maxScore: 10,
      weightPercent: 10,
      details: `${detectedContact.email ? 'Email verified' : 'Missing email'} · ${detectedContact.phone ? 'Phone verified' : 'Missing phone'} · ${detectedContact.linkedin ? 'LinkedIn found' : 'No LinkedIn'} · ${detectedContact.github ? 'GitHub found' : 'No GitHub'}.`,
      calculationExplanation: contactParts.length > 0
        ? `${contactParts.join(' + ')} = ${contactScore} / 10 marks.`
        : 'No verified contact information detected = 0 / 10 marks.',
      ...(contactPct < 70 && {
        lowScoreReason: 'Essential contact links (email, phone, LinkedIn, or GitHub/Portfolio) or core resume sections are missing.',
        howToImprove: 'Ensure email address, phone number, city/state, LinkedIn URL, and GitHub/Portfolio links appear as plain selectable text in your header.',
      }),
    });

    const overallScore = Math.min(100, Math.round(criteria.reduce((sum, c) => sum + c.score, 0)));

    // Derive Strengths & Weaknesses honestly from evaluated signals
    if (relevantSkillsFound.length > 0) {
      strengths.push(`Strong alignment on ${relevantSkillsFound.length} required skills (${relevantSkillsFound.slice(0, 5).join(', ')}).`);
    }
    if (matchedKeywords.length >= 5) {
      strengths.push(`Solid job description keyword coverage (${matchedKeywords.length} matched terms).`);
    }
    if (matchedActionVerbs.length >= 4) {
      strengths.push(`Effective engineering action verbs detected (${matchedActionVerbs.slice(0, 4).join(', ')}).`);
    }
    if (metricMatches.length >= 2) {
      strengths.push(`Quantified results included (${metricMatches.length} measurable metrics detected).`);
    }
    if (detectedContact.email && detectedContact.phone && detectedContact.linkedin) {
      strengths.push('Complete, ATS-readable recruiter contact header (Email, Phone, LinkedIn).');
    }
    if (isFresherProfile && hasProjSection) {
      strengths.push('Fresher fairness applied: Technical projects and skills credited cleanly without corporate-experience bias.');
    }

    if (missingSkillsRequired.length > 0) {
      weaknesses.push(`Missing ${missingSkillsRequired.length} skill(s) listed in target JD: ${missingSkillsRequired.slice(0, 6).join(', ')}.`);
    }
    if (missingKeywords.length > 4) {
      weaknesses.push(`Missing ${missingKeywords.length} important job keywords (e.g., ${missingKeywords.slice(0, 5).join(', ')}).`);
    }
    if (metricMatches.length === 0) {
      weaknesses.push('No quantifiable impact metrics (%, latency, users, scale) detected in bullets.');
    }
    if (bulletLines.length < 4) {
      weaknesses.push('Insufficient bulleted structure for crisp ATS and recruiter scanning.');
    }
    if (!detectedContact.linkedin || !detectedContact.github) {
      weaknesses.push(`Missing ${!detectedContact.linkedin ? 'LinkedIn' : ''}${!detectedContact.linkedin && !detectedContact.github ? ' and ' : ''}${!detectedContact.github ? 'GitHub' : ''} profile link.`);
    }

    // Concrete suggestions
    if (missingSkillsRequired.length > 0) {
      suggestions.push(`Add genuine missing required skills to your Skills and Projects sections: ${missingSkillsRequired.slice(0, 6).join(', ')}.`);
    }
    if (missingKeywords.length > 0) {
      suggestions.push(`Incorporate key terminology from the job posting where accurate: ${missingKeywords.slice(0, 6).join(', ')}.`);
    }
    if (metricMatches.length < 2) {
      suggestions.push('Quantify achievements inside project and internship bullets (e.g., "Cut query latency by 35%" or "Supported 1,200+ active records").');
    }
    if (matchedActionVerbs.length < 4) {
      suggestions.push('Start each bullet point with strong engineering verbs (Engineered, Architected, Automated, Optimized, Implemented).');
    }
    if (!detectedContact.linkedin || !detectedContact.github) {
      suggestions.push(`Include direct URLs for ${!detectedContact.linkedin ? 'LinkedIn' : ''}${!detectedContact.linkedin && !detectedContact.github ? ' and ' : ''}${!detectedContact.github ? 'GitHub' : ''} in your top contact header.`);
    }
    if (formattingIssues.length > 0 && suggestions.length < 5) {
      suggestions.push('Use standard uppercase section titles (PROFESSIONAL SUMMARY, EDUCATION, TECHNICAL SKILLS, PROJECTS, EXPERIENCE) in a single-column layout.');
    }

    const { interpretation, colorTier } = getScoreTier(overallScore);

    const jobRoleCompatPct = Math.round(skillsPct * 0.45 + kwPct * 0.35 + projExpPct * 0.2);

    const subMetrics: AtsSubMetrics = {
      skillsMatchPct: skillsPct,
      keywordMatchPct: kwPct,
      formattingPct: fmtPct,
      educationRelevancePct: eduPct,
      experienceProjectRelevancePct: projExpPct,
      contactCompletenessPct: contactPct,
      jobRoleCompatibilityPct: jobRoleCompatPct,
    };

    return {
      success: true,
      mode: 'ats-jd',
      sourceMode,
      fileName,
      fileType,
      wordCount,
      extractedText: cleanText,
      overallScore,
      interpretation,
      colorTier,
      subMetrics,
      criteria,
      strengths,
      weaknesses,
      matchedKeywords,
      missingKeywords,
      relevantSkillsFound,
      missingSkillsRequired,
      formattingIssues,
      suggestions,
      detectedSections,
      detectedContact,
      educationMatchSummary:
        eduPct >= 80
          ? 'Education credentials, degree, and specialization align well with the job posting.'
          : eduPct >= 50
          ? 'Partial education match — ensure degree, branch, graduation year, and CGPA are clearly formatted.'
          : 'Education match is low — add clear degree name, specialization, institution, and academic score.',
      experienceMatchSummary: hasExpSection
        ? `Experience/internship history and projects scored ${projExpScore}/15 against role requirements.`
        : isFresherProfile
        ? `Fresher mode evaluated ${projectCount} project(s), action verbs, and skills without corporate bias (${projExpScore}/15).`
        : 'No internships/work experience detected; strengthen technical projects with metrics and role keywords.',
      jobRoleCompatibilitySummary: `Estimated ${jobRoleCompatPct}% role compatibility based on ${relevantSkillsFound.length}/${jdSkills.length || 'detected'} skills and ${matchedKeywords.length}/${jdKeywords.length} job keywords.`,
      disclaimer:
        'This is a transparent heuristic ATS estimate computed from your resume content and job description overlap. It is NOT a proprietary employer ATS score (such as Workday, Greenhouse, or Taleo) and does not guarantee interview selection.',
    };
  } else {
    // =========================================================================
    // GENERAL RESUME QUALITY MODEL (No Job Description Provided = 100%)
    // Clear, honest quality scoring without fabricating a JD match
    // =========================================================================
    relevantSkillsFound = allResumeSkillsCombined;

    // 1. Skills Presentation & Breadth (25%)
    const skillRatio = Math.min(1, allResumeSkillsCombined.length / 10);
    const skillScore = roundHalf(skillRatio * 25);
    const skillPct = Math.round((skillScore / 25) * 100);
    criteria.push({
      key: 'skills_presentation',
      label: 'Skills Presentation & Depth',
      score: skillScore,
      maxScore: 25,
      weightPercent: 25,
      details: `Detected ${allResumeSkillsCombined.length} technical/domain skills. Paste a Job Description to unlock exact role gap matching.`,
      calculationExplanation: `Detected ${allResumeSkillsCombined.length} skills (benchmark: 10+ well-categorized skills). Formula: min(1, ${allResumeSkillsCombined.length} ÷ 10) × 25 = ${skillScore} / 25 marks.`,
      ...(skillPct < 70 && {
        lowScoreReason: `Only ${allResumeSkillsCombined.length} distinct technical skills were detected.`,
        howToImprove: 'Group skills clearly by Languages, Frameworks, Databases, Cloud, and Developer Tools (target 8–12 verified skills).',
      }),
    });

    // 2. Project Relevance & Impact (20%) — Fresher-Fair
    let projScore = 0;
    const pParts: string[] = [];
    if (hasProjSection) {
      projScore += projectCount >= 2 ? 8 : 5;
      pParts.push(projectCount >= 2 ? 'Multiple projects (+8)' : '1 project (+5)');
    } else {
      pParts.push('No Projects heading (+0)');
    }
    const verbPts = roundHalf(Math.min(6, matchedActionVerbs.length * 1.5));
    projScore += verbPts;
    pParts.push(`${matchedActionVerbs.length} action verbs (+${verbPts})`);

    const metricPts = roundHalf(Math.min(6, metricMatches.length * 2.5));
    projScore += metricPts;
    pParts.push(`${metricMatches.length} quantified metrics (+${metricPts})`);
    if (wordCount < 30) projScore = 0;
    projScore = roundHalf(Math.min(20, projScore));
    const projPct = Math.round((projScore / 20) * 100);
    criteria.push({
      key: 'project_relevance',
      label: 'Project Relevance & Impact',
      score: projScore,
      maxScore: 20,
      weightPercent: 20,
      details: `${hasProjSection ? 'Projects section verified' : 'No clear Projects section'} · ${matchedActionVerbs.length} action verbs · ${metricMatches.length} quantified metrics.`,
      calculationExplanation: `${pParts.join(' + ')} = ${projScore} / 20 marks.`,
      ...(projPct < 70 && {
        lowScoreReason: !hasProjSection
          ? 'Projects section missing — hands-on projects are essential for evaluating practical skill application.'
          : 'Project bullets need stronger action verbs and measurable performance or user-scale outcomes.',
        howToImprove: 'Include 2–3 substantial projects naming technologies used, your role, and quantifiable outcomes.',
      }),
    });

    // 3. Resume Completeness & Experience/Activities (15%) — Fresher-Fair
    let compScore = 0;
    const cParts: string[] = [];
    if (hasExpSection) {
      compScore += 8;
      cParts.push('Experience/Internship listed (+8)');
    } else if (isFresherProfile && hasProjSection) {
      compScore += 6;
      cParts.push('Fresher fairness via Projects (+6)');
    }
    if (hasActivitiesOrCerts) {
      compScore += 4;
      cParts.push('Certifications/Activities (+4)');
    }
    if (detectedSections.includes('Summary / Objective')) {
      compScore += 3;
      cParts.push('Summary/Objective (+3)');
    }
    compScore = roundHalf(Math.min(15, compScore));
    const compPct = Math.round((compScore / 15) * 100);
    criteria.push({
      key: 'completeness_experience',
      label: 'Completeness, Experience & Credentials',
      score: compScore,
      maxScore: 15,
      weightPercent: 15,
      details: `${detectedSections.length} sections verified · ${hasExpSection ? 'Experience present' : 'Fresher project equivalence active'} · ${hasActivitiesOrCerts ? 'Certs/activities found' : 'No certs/activities listed'}.`,
      calculationExplanation: cParts.length > 0
        ? `${cParts.join(' + ')} = ${compScore} / 15 marks.`
        : 'Add Summary, Projects/Experience, and Certifications/Activities = 0 / 15 marks.',
      ...(compPct < 70 && {
        lowScoreReason: 'Resume is missing a Professional Summary, Certifications, or technical activities (hackathons/workshops).',
        howToImprove: 'Add a concise 2-sentence Professional Summary plus relevant certifications, hackathons, or internships.',
      }),
    });

    // 4. Formatting & Readability (15%)
    let fmtScore = 0;
    const fParts: string[] = [];
    if (wordCount >= 250 && wordCount <= 1050) { fmtScore += 5; fParts.push(`Optimal word count (${wordCount}, +5)`); }
    else if (wordCount >= 120) { fmtScore += 2.5; fParts.push(`Brief/dense word count (${wordCount}, +2.5)`); }
    if (bulletLines.length >= 5) { fmtScore += 5; fParts.push(`${bulletLines.length} bullet lines (+5)`); }
    else if (bulletLines.length >= 2) { fmtScore += 2.5; fParts.push(`${bulletLines.length} bullet lines (+2.5)`); }
    if (detectedSections.length >= 4) { fmtScore += 5; fParts.push(`${detectedSections.length} standard headings (+5)`); }
    else if (detectedSections.length >= 2) { fmtScore += 2.5; fParts.push(`${detectedSections.length} headings (+2.5)`); }
    if (wordCount < 25) fmtScore = 0;
    fmtScore = roundHalf(Math.min(15, fmtScore));
    const fmtPct = Math.round((fmtScore / 15) * 100);
    criteria.push({
      key: 'formatting_readability',
      label: 'Formatting & Readability',
      score: fmtScore,
      maxScore: 15,
      weightPercent: 15,
      details: `${wordCount} words · ${bulletLines.length} structured bullets · ${detectedSections.length} detected headings.`,
      calculationExplanation: fParts.length > 0 ? `${fParts.join(' + ')} = ${fmtScore} / 15 marks.` : '0 / 15 marks.',
      ...(fmtPct < 70 && {
        lowScoreReason: 'Low bullet density, too little text, or missing standard ATS section headings.',
        howToImprove: 'Format content into concise bullet points under standard section headings (300–750 words total).',
      }),
    });

    // 5. Education Presentation (15%)
    let eduScore = 0;
    const eParts: string[] = [];
    if (hasEdu) { eduScore += 4; eParts.push('Education heading (+4)'); }
    if (hasDegree) { eduScore += 5; eParts.push('Degree specified (+5)'); }
    if (hasMajor) { eduScore += 3; eParts.push('Specialization (+3)'); }
    if (hasGpa) { eduScore += 3; eParts.push('CGPA/Percentage (+3)'); }
    eduScore = roundHalf(Math.min(15, eduScore));
    const eduPct = Math.round((eduScore / 15) * 100);
    criteria.push({
      key: 'education_presentation',
      label: 'Education Presentation',
      score: eduScore,
      maxScore: 15,
      weightPercent: 15,
      details: hasDegree ? 'Degree and academic details detected.' : 'Degree, specialization, or CGPA not clearly detected.',
      calculationExplanation: eParts.length > 0 ? `${eParts.join(' + ')} = ${eduScore} / 15 marks.` : '0 / 15 marks.',
      ...(eduPct < 70 && {
        lowScoreReason: 'Academic credentials lack clear degree name, specialization, or CGPA/percentage.',
        howToImprove: 'Include University, Degree, Branch/Major, Start–End Year (or Graduation Year), and CGPA/Percentage.',
      }),
    });

    // 6. Contact Information (10%)
    let contactScore = 0;
    const ctParts: string[] = [];
    if (detectedContact.email) { contactScore += 3; ctParts.push('Email (+3)'); }
    if (detectedContact.phone) { contactScore += 3; ctParts.push('Phone (+3)'); }
    if (detectedContact.linkedin) { contactScore += 2; ctParts.push('LinkedIn (+2)'); }
    if (detectedContact.github || detectedContact.portfolio) { contactScore += 2; ctParts.push('GitHub/Portfolio (+2)'); }
    contactScore = roundHalf(Math.min(10, contactScore));
    const contactPct = Math.round((contactScore / 10) * 100);
    criteria.push({
      key: 'contact_information',
      label: 'Contact Information',
      score: contactScore,
      maxScore: 10,
      weightPercent: 10,
      details: `${detectedContact.email ? 'Email verified' : 'Missing email'} · ${detectedContact.phone ? 'Phone verified' : 'Missing phone'} · ${detectedContact.linkedin ? 'LinkedIn found' : 'No LinkedIn'}.`,
      calculationExplanation: ctParts.length > 0 ? `${ctParts.join(' + ')} = ${contactScore} / 10 marks.` : '0 / 10 marks.',
      ...(contactPct < 70 && {
        lowScoreReason: 'Missing key contact details such as email, phone, LinkedIn, or GitHub/Portfolio.',
        howToImprove: 'Place Email, Phone, City/State, LinkedIn, and GitHub URLs clearly at the top of your resume.',
      }),
    });

    const overallScore = Math.min(100, Math.round(criteria.reduce((sum, c) => sum + c.score, 0)));
    const { interpretation, colorTier } = getScoreTier(overallScore);

    if (allResumeSkillsCombined.length >= 8) {
      strengths.push(`Well-rounded technical profile with ${allResumeSkillsCombined.length} verified skills.`);
    }
    if (matchedActionVerbs.length >= 4) {
      strengths.push(`Strong action-oriented phrasing (${matchedActionVerbs.slice(0, 4).join(', ')}).`);
    }
    if (detectedContact.email && detectedContact.phone && detectedContact.linkedin) {
      strengths.push('Recruiter-ready contact header with verified Email, Phone, and LinkedIn.');
    }
    if (isFresherProfile && hasProjSection) {
      strengths.push('Fresher fairness applied: Academic projects evaluated constructively without penalizing zero corporate experience.');
    }

    if (metricMatches.length === 0) {
      weaknesses.push('No quantified impact numbers found in project or experience bullets.');
    }
    if (!hasActivitiesOrCerts) {
      weaknesses.push('No certifications, workshops, or hackathon achievements listed.');
    }
    if (!detectedContact.github) {
      weaknesses.push('GitHub or technical portfolio link not found.');
    }

    suggestions.push('Paste a Target Job Description above to unlock Job-Specific ATS Matching (Required Skills 30% + Keywords 20%) and Skill Gap Analysis.');
    if (metricMatches.length < 2) {
      suggestions.push('Add measurable numbers to your project/experience bullets (percentages, latency gains, record counts, or user scale).');
    }
    if (matchedActionVerbs.length < 4) {
      suggestions.push('Lead bullet points with active engineering verbs (Engineered, Architected, Automated, Optimized).');
    }
    if (!detectedContact.linkedin || !detectedContact.github) {
      suggestions.push('Include clickable LinkedIn and GitHub URLs in your contact header.');
    }

    const subMetrics: AtsSubMetrics = {
      skillsMatchPct: skillPct,
      keywordMatchPct: 0,
      formattingPct: fmtPct,
      educationRelevancePct: eduPct,
      experienceProjectRelevancePct: projPct,
      contactCompletenessPct: contactPct,
      jobRoleCompatibilityPct: 0,
    };

    return {
      success: true,
      mode: 'general-quality',
      sourceMode,
      fileName,
      fileType,
      wordCount,
      extractedText: cleanText,
      overallScore,
      interpretation,
      colorTier,
      subMetrics,
      criteria,
      strengths,
      weaknesses,
      matchedKeywords: [],
      missingKeywords: [],
      relevantSkillsFound,
      missingSkillsRequired: [],
      formattingIssues,
      suggestions,
      detectedSections,
      detectedContact,
      educationMatchSummary:
        eduPct >= 75
          ? 'Education section clearly presents degree, specialization, and academic performance.'
          : 'Add full degree title, branch, timeline, and CGPA/percentage for recruiter clarity.',
      experienceMatchSummary: hasExpSection
        ? 'Internships/work experience and project details are structured clearly.'
        : isFresherProfile
        ? 'Fresher fairness active: projects and technical depth evaluated without corporate bias.'
        : 'Add technical projects or internships to strengthen practical proof.',
      jobRoleCompatibilitySummary:
        'General Resume Quality mode active (no Job Description provided). Paste a target JD to compute role compatibility.',
      disclaimer:
        'No job description was entered, so this shows a General Resume Quality Score (0–100) rather than a job-specific ATS compatibility score. All scores are heuristic estimates and do not guarantee employer selection.',
    };
  }
}

function getScoreTier(overallScore: number): {
  interpretation: AtsAnalysisResult['interpretation'];
  colorTier: AtsAnalysisResult['colorTier'];
} {
  if (overallScore >= 90) return { interpretation: 'Excellent Match', colorTier: 'green' };
  if (overallScore >= 80) return { interpretation: 'Very Good', colorTier: 'green' };
  if (overallScore >= 70) return { interpretation: 'Good', colorTier: 'yellow' };
  if (overallScore >= 60) return { interpretation: 'Needs Improvement', colorTier: 'yellow' };
  return { interpretation: 'Requires Major Improvements', colorTier: 'red' };
}
