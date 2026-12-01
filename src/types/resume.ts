export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state?: string;
  linkedInUrl: string;
  gitHubUrl: string;
  portfolioUrl?: string;
  careerObjective?: string;
  summary: string;
}

export interface Education {
  id?: string;
  collegeName: string;
  degree: string;
  branch: string;
  graduationYear: string;
  semesterOrGradYear?: string;
  startYear?: string;
  endYear?: string;
  score: string;
}

export interface Skills {
  programmingLanguages: string[];
  frameworks?: string[];
  technicalSkills: string[];
  databases?: string[];
  cloudPlatforms?: string[];
  toolsAndTechnologies: string[];
  otherSkills?: string[];
  softSkills: string[];
}

export interface Project {
  id: string;
  title: string;
  role?: string;
  description: string;
  technologies: string[];
  projectLink: string;
  achievements?: string;
}

export interface Experience {
  id: string;
  companyName: string;
  jobRole: string;
  duration: string;
  description: string;
  achievements?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuingOrganization: string;
  year: string;
  completionDate?: string;
  credentialLink?: string;
}

export interface AchievementsAndActivities {
  workshops: string[];
  hackathons: string[];
  competitions: string[];
  leadership: string[];
  volunteering: string[];
  other: string[];
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  education: Education;
  educations?: Education[];
  skills: Skills;
  projects: Project[];
  experiences: Experience[];
  certifications: Certification[];
  achievementsAndActivities?: AchievementsAndActivities;
  fresher: boolean;
  targetRole: string;
}

export interface ScoreBreakdown {
  personalInfoScore: number;
  personalInfoMax: number;
  educationScore: number;
  educationMax: number;
  technicalSkillsScore: number;
  technicalSkillsMax: number;
  projectsScore: number;
  projectsMax: number;
  experienceScore: number;
  experienceMax: number;
  certificationsScore: number;
  certificationsMax: number;
  presentationScore: number;
  presentationMax: number;
  totalScore: number;
  atsCompatibilityScore: number;
  performanceTier: 'Excellent' | 'Good' | 'Needs Improvement' | 'Poor';
}

export interface AnalysisResponse {
  success: boolean;
  message: string;
  scoreBreakdown: ScoreBreakdown;
  strengths: string[];
  missingInformation: string[];
  weakPoints: string[];
  personalizedSuggestions: string[];
  recommendedSkillsToLearn: string[];
  aiExecutiveSummary: string;
  disclaimer: string;
}

export interface AtsCriterionScore {
  key: string;
  label: string;
  score: number;
  maxScore: number;
  weightPercent: number;
  details: string;
  calculationExplanation: string;
  lowScoreReason?: string;
  howToImprove?: string;
}

export interface AtsDetectedContact {
  email: string | null;
  phone: string | null;
  linkedin: boolean;
  github: boolean;
  portfolio: boolean;
}

export interface AtsSubMetrics {
  skillsMatchPct: number;
  keywordMatchPct: number;
  formattingPct: number;
  educationRelevancePct: number;
  experienceProjectRelevancePct: number;
  contactCompletenessPct: number;
  jobRoleCompatibilityPct: number;
}

export interface AtsAnalysisResult {
  success: boolean;
  mode: 'ats-jd' | 'general-quality';
  sourceMode: 'upload' | 'manual';
  fileName: string;
  fileType: 'pdf' | 'docx' | 'text' | 'manual-form';
  wordCount: number;
  extractedText: string;
  overallScore: number;
  interpretation:
    | 'Excellent Match'
    | 'Very Good'
    | 'Good'
    | 'Needs Improvement'
    | 'Requires Major Improvements';
  colorTier: 'green' | 'yellow' | 'red';
  subMetrics: AtsSubMetrics;
  criteria: AtsCriterionScore[];
  strengths: string[];
  weaknesses: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  relevantSkillsFound: string[];
  missingSkillsRequired: string[];
  formattingIssues: string[];
  suggestions: string[];
  detectedSections: string[];
  detectedContact: AtsDetectedContact;
  educationMatchSummary: string;
  experienceMatchSummary: string;
  jobRoleCompatibilitySummary: string;
  aiSummary?: string;
  disclaimer: string;
}

export interface UserAccount {
  name: string;
  email: string;
}
