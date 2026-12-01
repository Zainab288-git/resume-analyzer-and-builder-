import { ResumeData, AnalysisResponse, ScoreBreakdown } from '../types/resume';

const EMAIL_REGEX = /^[A-Za-z0-9+_.-]+@(.+)$/;
const ACTION_VERBS = [
  'built', 'developed', 'created', 'designed', 'engineered', 'implemented', 'optimized',
  'spearheaded', 'orchestrated', 'automated', 'enhanced', 'resolved', 'collaborated',
  'integrated', 'deployed', 'refactored', 'analyzed', 'delivered', 'maintained', 'led'
];

export function calculateResumeScore(data: ResumeData): AnalysisResponse {
  const strengths: string[] = [];
  const missingInfo: string[] = [];
  const weakPoints: string[] = [];
  const suggestions: string[] = [];

  // 1. Personal Information (10 Marks)
  let personalScore = 0;
  const p = data.personalInfo;
  if (p) {
    if (p.fullName && p.fullName.trim().length > 0) {
      personalScore += 2;
    } else {
      missingInfo.push('Full Name is missing in Personal Information.');
    }

    if (p.email && EMAIL_REGEX.test(p.email.trim())) {
      personalScore += 2;
    } else {
      missingInfo.push('Valid professional email address is missing.');
    }

    if (p.phone && p.phone.trim().length >= 7) {
      personalScore += 2;
    } else {
      missingInfo.push('Contact phone number is missing.');
    }

    if (p.city && p.city.trim().length > 0) {
      personalScore += 1;
    } else {
      missingInfo.push('City / Location is missing.');
    }

    if (p.linkedInUrl && p.linkedInUrl.toLowerCase().includes('linkedin.com')) {
      personalScore += 2;
      strengths.push('LinkedIn profile included for recruiter verification and network proof.');
    } else {
      weakPoints.push('No LinkedIn profile provided; recruiters frequently cross-check profiles.');
      suggestions.push('Add your customized LinkedIn URL (e.g. linkedin.com/in/yourname) to boost credibility.');
    }

    if (p.gitHubUrl && p.gitHubUrl.toLowerCase().includes('github.com')) {
      personalScore += 1;
      strengths.push('GitHub profile included to showcase active open code repositories.');
    } else {
      suggestions.push('Include a GitHub profile link so hiring managers can inspect your coding projects.');
    }
  } else {
    missingInfo.push('Complete Personal Information section is missing.');
  }

  // 2. Education (15 Marks)
  let eduScore = 0;
  const edu = (data.educations && data.educations.length > 0 ? data.educations[0] : data.education);
  if (edu) {
    if (edu.collegeName && edu.collegeName.trim().length > 0) {
      eduScore += 3;
    } else {
      missingInfo.push('College / University name is missing.');
    }

    if (edu.degree && edu.degree.trim().length > 0) {
      eduScore += 2;
    }
    if (edu.branch && edu.branch.trim().length > 0) {
      eduScore += 2;
    }

    const gradOrTimeline = edu.graduationYear || edu.semesterOrGradYear || edu.endYear;
    if (gradOrTimeline && gradOrTimeline.trim().length > 0) {
      eduScore += 3;
    } else {
      missingInfo.push('Graduation year is missing; recruiters use this to determine batch eligibility.');
    }

    if (edu.score && edu.score.trim().length > 0) {
      eduScore += 5;
      strengths.push(`Academic score (CGPA/Percentage) clearly highlighted: ${edu.score}`);
    } else {
      weakPoints.push('CGPA or Percentage not mentioned in Education.');
      suggestions.push('Add your CGPA or percentage, especially as a fresher to establish academic diligence.');
    }
  }

  // 3. Technical Skills (20 Marks)
  let skillScore = 0;
  const s = data.skills;
  const progCount = s?.programmingLanguages?.length || 0;
  const techCount =
    (s?.technicalSkills?.length || 0) +
    (s?.frameworks?.length || 0) +
    (s?.databases?.length || 0) +
    (s?.cloudPlatforms?.length || 0);
  const softCount = (s?.softSkills?.length || 0) + (s?.otherSkills?.length || 0);
  const toolCount = s?.toolsAndTechnologies?.length || 0;

  if (progCount >= 3) {
    skillScore += 6;
    strengths.push(`Strong foundation of programming languages (${progCount} languages listed).`);
  } else if (progCount >= 1) {
    skillScore += 3 + (progCount * 1);
  } else {
    missingInfo.push('No primary programming languages listed (e.g. Java, Python, C++, JavaScript).');
    suggestions.push('Add primary programming languages relevant to your desired developer track.');
  }

  if (techCount >= 4) {
    skillScore += 6;
    strengths.push(`Diverse technical stack spanning ${techCount} frameworks and engineering concepts.`);
  } else if (techCount >= 1) {
    skillScore += techCount * 1.5;
  } else {
    weakPoints.push('Technical frameworks and domain skills are sparse.');
    suggestions.push('List core frameworks such as Spring Boot, React, Node.js, SQL, REST APIs.');
  }

  if (toolCount >= 3) {
    skillScore += 4;
    strengths.push('Familiarity with industry tools demonstrated (Git, Docker, Postman, Linux, etc.).');
  } else if (toolCount >= 1) {
    skillScore += toolCount * 1.3;
  } else {
    suggestions.push('Mention essential developer tools like Git, GitHub, Maven/Gradle, Postman, and Docker.');
  }

  if (softCount >= 3) {
    skillScore += 4;
  } else if (softCount >= 1) {
    skillScore += softCount * 1.3;
  } else {
    suggestions.push('Add 3-4 soft skills such as Problem Solving, Agile Collaboration, and Communication.');
  }

  // 4. Projects (20 Marks)
  let projectScore = 0;
  const projects = data.projects || [];
  if (projects.length > 0) {
    if (projects.length >= 3) {
      projectScore += 8;
      strengths.push(`Rich project portfolio with ${projects.length} technical projects.`);
    } else if (projects.length >= 2) {
      projectScore += 6;
    } else {
      projectScore += 3.5;
      weakPoints.push('Only 1 project listed; candidate resumes are much stronger with 2-3 detailed projects.');
      suggestions.push('Add at least 2 full-stack or domain-specific projects showing end-to-end development.');
    }

    let hasTechStack = false;
    let hasLink = false;
    let hasGoodDescription = false;

    for (const proj of projects) {
      if (proj.technologies && proj.technologies.length > 0) hasTechStack = true;
      if (proj.projectLink && proj.projectLink.trim().length > 0) hasLink = true;
      if (proj.description && proj.description.trim().length > 60) hasGoodDescription = true;
    }

    if (hasTechStack) {
      projectScore += 5;
      strengths.push('Project tech stacks clearly identified.');
    } else {
      suggestions.push('Tag the exact technologies used for each project (e.g. Java, Spring Boot, MySQL, React).');
    }

    if (hasGoodDescription) {
      projectScore += 4.5;
    } else {
      weakPoints.push('Project descriptions are brief and lack implementation details.');
      suggestions.push('Expand project descriptions with the problem solved, architecture used, and quantifiable results.');
    }

    if (hasLink) {
      projectScore += 2.5;
      strengths.push('Live demo or GitHub repository links provided for projects.');
    } else {
      suggestions.push('Include live deployment URLs or GitHub repository links for your top projects.');
    }
  } else {
    missingInfo.push('No projects listed. Projects are the centerpiece of an engineering fresher resume!');
    suggestions.push('Urgent: Add 2-3 academic or personal projects showcasing real-world problem-solving.');
  }

  // 5. Internship and Work Experience (15 Marks) - Fresher-Friendly
  let expScore = 0;
  const experiences = data.experiences || [];
  if (experiences.length > 0) {
    if (experiences.length >= 2) expScore += 7;
    else expScore += 5;

    for (const exp of experiences) {
      if (exp.companyName && exp.companyName.trim()) expScore += 2;
      if (exp.jobRole && exp.jobRole.trim()) expScore += 2;
      if (exp.description && exp.description.trim().length > 50) expScore += 4;
    }
    strengths.push('Prior internship/work experience documented with role and responsibilities.');
  } else {
    if (data.fresher) {
      // Fresher fairness: evaluate projects, academics, and skills so fresher is not penalized
      let fresherComp = 0;
      if (projects.length >= 2) fresherComp += 6;
      if (projects.length >= 3) fresherComp += 3;
      if (progCount + techCount >= 7) fresherComp += 4;
      if (edu?.score && edu.score.trim()) fresherComp += 2;

      expScore = Math.min(15, fresherComp);
      strengths.push('Fresher fairness evaluation active: Academic projects and technical depth evaluated without corporate bias.');
      suggestions.push('Consider pursuing a software development internship or open-source contribution to add industry experience.');
    } else {
      weakPoints.push('No work experience or internship entries provided.');
      suggestions.push('Add any relevant internships, freelance work, or campus technical lead responsibilities.');
    }
  }

  // 6. Certifications (10 Marks)
  let certScore = 0;
  const certs = data.certifications || [];
  if (certs.length > 0) {
    if (certs.length >= 2) {
      certScore += 10;
      strengths.push(`Multiple industry certifications (${certs.length}) validating specialized knowledge.`);
    } else {
      certScore += 7;
      strengths.push(`Verified certification listed: ${certs[0].name}`);
    }
  } else {
    if (data.fresher && projectScore >= 16) {
      certScore += 4; // partial fresher grace for strong projects
    }
    weakPoints.push('No certifications listed.');
    suggestions.push('Earn reputable certifications (e.g. AWS Certified Cloud Practitioner, Oracle Java Associate, HackerRank Problem Solving).');
  }

  // 7. Professional Presentation (10 Marks)
  let presentationScore = 0;
  let actionVerbCount = 0;
  let allText = '';

  if (p?.summary && p.summary.trim().length >= 40) {
    presentationScore += 3;
    strengths.push('Professional summary provided to hook hiring managers in the first 6 seconds.');
  } else {
    suggestions.push('Include a 2-3 sentence impactful Professional Summary highlighting your technical stack and career objective.');
  }

  for (const proj of projects) {
    if (proj.description) allText += ' ' + proj.description.toLowerCase();
  }
  for (const exp of experiences) {
    if (exp.description) allText += ' ' + exp.description.toLowerCase();
  }

  for (const verb of ACTION_VERBS) {
    if (allText.includes(verb)) {
      actionVerbCount++;
    }
  }

  if (actionVerbCount >= 4) {
    presentationScore += 5;
    strengths.push(`High impact action verbs detected (${actionVerbCount} verbs: developed, engineered, optimized, etc.).`);
  } else if (actionVerbCount >= 1) {
    presentationScore += 2.5;
    suggestions.push('Use more strong action verbs at the start of bullet points (e.g., Engineered, Architected, Automated).');
  } else {
    weakPoints.push('Descriptions lack high-impact action verbs.');
    suggestions.push('Rewrite project bullets using the Google STAR format: Action Verb + Task + Quantifiable Result.');
  }

  if (missingInfo.length === 0) {
    presentationScore += 2;
  } else {
    presentationScore += 1;
  }

  // Totals & Bounds
  const personalInfoScore = Math.min(10, Math.round(personalScore * 10) / 10);
  const educationScore = Math.min(15, Math.round(eduScore * 10) / 10);
  const technicalSkillsScore = Math.min(20, Math.round(skillScore * 10) / 10);
  const projectsScore = Math.min(20, Math.round(projectScore * 10) / 10);
  const experienceScore = Math.min(15, Math.round(expScore * 10) / 10);
  const certificationsScore = Math.min(10, Math.round(certScore * 10) / 10);
  const presScore = Math.min(10, Math.round(presentationScore * 10) / 10);

  const rawTotal = personalInfoScore + educationScore + technicalSkillsScore + projectsScore + experienceScore + certificationsScore + presScore;
  const totalScore = Math.min(100, Math.round(rawTotal * 10) / 10);

  let performanceTier: 'Excellent' | 'Good' | 'Needs Improvement' | 'Poor';
  if (totalScore >= 80) performanceTier = 'Excellent';
  else if (totalScore >= 60) performanceTier = 'Good';
  else if (totalScore >= 40) performanceTier = 'Needs Improvement';
  else performanceTier = 'Poor';

  // ATS Compatibility Score calculation
  let ats = 50;
  if (p?.email && p?.phone) ats += 10;
  if (p?.linkedInUrl) ats += 6;
  if (p?.gitHubUrl) ats += 4;
  if (edu?.degree) ats += 10;
  if (progCount >= 2 && techCount >= 2) ats += 10;
  if (projects.length >= 1) ats += 5;
  if (actionVerbCount >= 3) ats += 5;
  const atsCompatibilityScore = Math.min(98, Math.round(ats));

  // Curated recommended skills
  const recommendedSkillsToLearn = getRecommendedSkills(data);

  const scoreBreakdown: ScoreBreakdown = {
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
    presentationScore: presScore,
    presentationMax: 10,
    totalScore,
    atsCompatibilityScore,
    performanceTier
  };

  const candidateName = p?.fullName || 'Candidate';
  let aiExecutiveSummary = '';
  if (totalScore >= 80) {
    aiExecutiveSummary = `${candidateName}'s resume demonstrates standout engineering depth with strong projects, solid technical competencies, and high ATS readiness. Polishing metric-driven bullets will maximize interview callbacks.`;
  } else if (totalScore >= 60) {
    aiExecutiveSummary = `${candidateName} has a competitive foundation. Scoring can be elevated above 80 by detailing quantifiable project outcomes, expanding industry tools, and acquiring a recognized certification.`;
  } else if (totalScore >= 40) {
    aiExecutiveSummary = `${candidateName}'s resume needs strategic enrichment. Focus on building 2 substantial technical projects, specifying exact tech stacks, and providing complete contact and academic milestones.`;
  } else {
    aiExecutiveSummary = `Resume requires fundamental restructuring. Complete all core sections including project descriptions, programming languages, and educational credentials to pass initial ATS screens.`;
  }

  return {
    success: true,
    message: 'Resume scored successfully with Java Spring Boot parity engine.',
    scoreBreakdown,
    strengths,
    missingInformation: missingInfo,
    weakPoints,
    personalizedSuggestions: suggestions,
    recommendedSkillsToLearn,
    aiExecutiveSummary,
    disclaimer: 'This score is an estimated evaluation based on standard ATS parameters and industry hiring benchmarks, not a guaranteed employer score.'
  };
}

function getRecommendedSkills(data: ResumeData): string[] {
  const existing = new Set<string>();
  const s = data.skills;
  if (s) {
    (s.programmingLanguages || []).forEach(x => existing.add(x.toLowerCase().trim()));
    (s.technicalSkills || []).forEach(x => existing.add(x.toLowerCase().trim()));
    (s.toolsAndTechnologies || []).forEach(x => existing.add(x.toLowerCase().trim()));
  }

  const pool = [
    'Docker & Containerization',
    'Spring Boot Microservices',
    'PostgreSQL & Database Indexing',
    'Git & GitHub Collaborative Workflow',
    'JUnit 5 & Mockito Unit Testing',
    'React & Modern TypeScript',
    'Redis In-Memory Caching',
    'AWS Cloud Fundamentals (S3, EC2, IAM)',
    'CI/CD Pipelines (GitHub Actions)',
    'REST API Security & JWT Authentication'
  ];

  return pool.filter(skill => {
    const sLower = skill.toLowerCase();
    for (const e of existing) {
      if (sLower.includes(e) || e.includes(sLower)) return false;
    }
    return true;
  }).slice(0, 5);
}
