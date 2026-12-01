import React, { useState } from 'react';
import {
  User,
  FileText,
  GraduationCap,
  Wrench,
  FolderGit2,
  Briefcase,
  Award,
  Trophy,
  Plus,
  Trash2,
  Sparkles,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  AchievementsAndActivities,
  Certification,
  Education,
  Experience,
  Project,
  ResumeData,
  Skills,
} from '../types/resume';
import { SAMPLE_TARGET_JD } from './AtsResumeAnalyzer';

interface ResumeFormProps {
  formData: ResumeData;
  setFormData: React.Dispatch<React.SetStateAction<ResumeData>>;
  onSubmit: (data: ResumeData) => void;
  isLoading: boolean;
  onLoadSample: () => void;
  onClear: () => void;
  jobDescription?: string;
  onJobDescriptionChange?: (jd: string) => void;
  submitLabel?: string;
}

const STEPS = [
  { id: 1, short: 'A. Personal', title: 'Personal Information', icon: User },
  { id: 2, short: 'B. Summary', title: 'Professional Summary', icon: FileText },
  { id: 3, short: 'C. Education', title: 'Education', icon: GraduationCap },
  { id: 4, short: 'D. Skills', title: 'Technical Skills', icon: Wrench },
  { id: 5, short: 'E. Projects', title: 'Projects', icon: FolderGit2 },
  { id: 6, short: 'F. Experience', title: 'Internships & Experience', icon: Briefcase },
  { id: 7, short: 'G. Certs', title: 'Certifications', icon: Award },
  { id: 8, short: 'H. Activities & JD', title: 'Achievements, Activities & Job Match', icon: Trophy },
];

const DEFAULT_ACTIVITIES: AchievementsAndActivities = {
  workshops: [],
  hackathons: [],
  competitions: [],
  leadership: [],
  volunteering: [],
  other: [],
};

export const ResumeForm: React.FC<ResumeFormProps> = ({
  formData,
  setFormData,
  onSubmit,
  isLoading,
  onLoadSample,
  onClear,
  jobDescription,
  onJobDescriptionChange,
  submitLabel = 'Analyze Resume (Unified Engine)',
}) => {
  const [step, setStep] = useState<number>(1);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const [skillInputs, setSkillInputs] = useState<Record<string, string>>({
    programmingLanguages: '',
    frameworks: '',
    toolsAndTechnologies: '',
    databases: '',
    cloudPlatforms: '',
    otherSkills: '',
  });

  const [activityInputs, setActivityInputs] = useState<Record<keyof AchievementsAndActivities, string>>({
    workshops: '',
    hackathons: '',
    competitions: '',
    leadership: '',
    volunteering: '',
    other: '',
  });

  // Ensure educations array is always initialized from legacy single education if needed
  const educations: Education[] =
    Array.isArray(formData.educations) && formData.educations.length > 0
      ? formData.educations
      : [
          {
            id: 'edu-1',
            collegeName: formData.education?.collegeName || '',
            degree: formData.education?.degree || '',
            branch: formData.education?.branch || '',
            graduationYear: formData.education?.graduationYear || '',
            semesterOrGradYear:
              formData.education?.semesterOrGradYear || formData.education?.graduationYear || '',
            startYear: formData.education?.startYear || '',
            endYear: formData.education?.endYear || '',
            score: formData.education?.score || '',
          },
        ];

  const handlePersonalChange = (field: keyof typeof formData.personalInfo, value: string) => {
    setFormData(prev => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value,
      },
    }));
  };

  // Multi-entry Education handlers (keeps legacy formData.education synced to entry #1)
  const syncEducations = (nextList: Education[]) => {
    const primary = nextList[0] || {
      collegeName: '',
      degree: '',
      branch: '',
      graduationYear: '',
      score: '',
    };
    setFormData(prev => ({
      ...prev,
      educations: nextList,
      education: {
        ...primary,
        graduationYear: primary.graduationYear || primary.semesterOrGradYear || primary.endYear || '',
      },
    }));
  };

  const addEducation = () => {
    syncEducations([
      ...educations,
      {
        id: `edu-${Date.now()}`,
        collegeName: '',
        degree: '',
        branch: '',
        graduationYear: '',
        semesterOrGradYear: '',
        startYear: '',
        endYear: '',
        score: '',
      },
    ]);
  };

  const updateEducation = (idx: number, field: keyof Education, value: string) => {
    const next = educations.map((ed, i) => {
      if (i !== idx) return ed;
      const updated = { ...ed, [field]: value };
      if (field === 'semesterOrGradYear') {
        updated.graduationYear = value;
      }
      return updated;
    });
    syncEducations(next);
  };

  const removeEducation = (idx: number) => {
    if (educations.length <= 1) return;
    syncEducations(educations.filter((_, i) => i !== idx));
  };

  // Skills handlers
  const addSkillTag = (category: keyof Skills, value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const current = formData.skills[category] || [];
    if (current.some(item => item.toLowerCase() === trimmed.toLowerCase())) return;
    setFormData(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        [category]: [...(prev.skills[category] || []), trimmed],
      },
    }));
  };

  const removeSkillTag = (category: keyof Skills, tag: string) => {
    setFormData(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        [category]: (prev.skills[category] || []).filter(t => t !== tag),
      },
    }));
  };

  // Projects handlers
  const addProject = () => {
    const newProj: Project = {
      id: Date.now().toString(),
      title: '',
      role: '',
      description: '',
      technologies: [],
      projectLink: '',
      achievements: '',
    };
    setFormData(prev => ({ ...prev, projects: [...prev.projects, newProj] }));
  };

  const updateProject = (id: string, field: keyof Project, value: any) => {
    setFormData(prev => ({
      ...prev,
      projects: prev.projects.map(p => (p.id === id ? { ...p, [field]: value } : p)),
    }));
  };

  const removeProject = (id: string) => {
    setFormData(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id),
    }));
  };

  // Experience handlers
  const addExperience = () => {
    const newExp: Experience = {
      id: Date.now().toString(),
      companyName: '',
      jobRole: '',
      duration: '',
      description: '',
      achievements: '',
    };
    setFormData(prev => ({ ...prev, experiences: [...prev.experiences, newExp] }));
  };

  const updateExperience = (id: string, field: keyof Experience, value: string) => {
    setFormData(prev => ({
      ...prev,
      experiences: prev.experiences.map(e => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  };

  const removeExperience = (id: string) => {
    setFormData(prev => ({
      ...prev,
      experiences: prev.experiences.filter(e => e.id !== id),
    }));
  };

  // Certifications handlers
  const addCertification = () => {
    const newCert: Certification = {
      id: Date.now().toString(),
      name: '',
      issuingOrganization: '',
      year: new Date().getFullYear().toString(),
      completionDate: '',
      credentialLink: '',
    };
    setFormData(prev => ({ ...prev, certifications: [...prev.certifications, newCert] }));
  };

  const updateCertification = (id: string, field: keyof Certification, value: string) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.map(c => (c.id === id ? { ...c, [field]: value } : c)),
    }));
  };

  const removeCertification = (id: string) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter(c => c.id !== id),
    }));
  };

  // Activities handlers
  const activities = formData.achievementsAndActivities || DEFAULT_ACTIVITIES;

  const addActivityItem = (category: keyof AchievementsAndActivities, value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const current = activities[category] || [];
    if (current.includes(trimmed)) return;
    setFormData(prev => ({
      ...prev,
      achievementsAndActivities: {
        ...(prev.achievementsAndActivities || DEFAULT_ACTIVITIES),
        [category]: [...current, trimmed],
      },
    }));
  };

  const removeActivityItem = (category: keyof AchievementsAndActivities, value: string) => {
    setFormData(prev => ({
      ...prev,
      achievementsAndActivities: {
        ...(prev.achievementsAndActivities || DEFAULT_ACTIVITIES),
        [category]: (activities[category] || []).filter(item => item !== value),
      },
    }));
  };

  // Step & Full Validation
  const validateStep = (targetStep: number): string[] => {
    const errs: string[] = [];
    if (targetStep === 1) {
      if (!formData.personalInfo.fullName.trim()) errs.push('Full Name is required.');
      if (!formData.personalInfo.email.trim()) errs.push('Professional Email is required.');
      else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(formData.personalInfo.email.trim())) {
        errs.push('Please enter a valid Professional Email address.');
      }
      if (!formData.personalInfo.phone.trim()) errs.push('Phone Number is required.');
      if (!formData.personalInfo.city.trim()) errs.push('City is required.');
    }
    if (targetStep === 3) {
      const primaryEdu = educations[0];
      if (!primaryEdu.collegeName.trim()) errs.push('College / University Name is required.');
      if (!primaryEdu.degree.trim()) errs.push('Degree is required.');
      if (!primaryEdu.branch.trim()) errs.push('Branch / Specialization is required.');
      if (!primaryEdu.semesterOrGradYear?.trim() && !primaryEdu.graduationYear?.trim() && !primaryEdu.endYear?.trim()) {
        errs.push('Current Semester or Graduation Year is required.');
      }
      if (!primaryEdu.score.trim()) errs.push('CGPA or Percentage is required.');
    }
    return errs;
  };

  const handleNextStep = () => {
    const errs = validateStep(step);
    if (errs.length > 0) {
      setValidationErrors(errs);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setValidationErrors([]);
    setStep(prev => Math.min(8, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevStep = () => {
    setValidationErrors([]);
    setStep(prev => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const allErrors = [...validateStep(1), ...validateStep(3)];
    if (allErrors.length > 0) {
      setValidationErrors(allErrors);
      if (validateStep(1).length > 0) setStep(1);
      else if (validateStep(3).length > 0) setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setValidationErrors([]);
    onSubmit({
      ...formData,
      educations,
      education: educations[0],
    });
  };

  const skillSections: Array<{
    key: keyof Skills;
    label: string;
    placeholder: string;
    quick: string[];
    badgeClass: string;
  }> = [
    {
      key: 'programmingLanguages',
      label: 'Programming Languages',
      placeholder: 'e.g. Java, Python, TypeScript, SQL',
      quick: ['Java', 'Python', 'JavaScript', 'TypeScript', 'C++', 'SQL'],
      badgeClass: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    },
    {
      key: 'frameworks',
      label: 'Frameworks & Libraries',
      placeholder: 'e.g. Spring Boot, React, Node.js, Django',
      quick: ['Spring Boot', 'React', 'Next.js', 'Express', 'Hibernate', 'Tailwind CSS'],
      badgeClass: 'bg-violet-50 text-violet-900 border-violet-200',
    },
    {
      key: 'databases',
      label: 'Databases',
      placeholder: 'e.g. PostgreSQL, MySQL, MongoDB, Redis',
      quick: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite', 'Firebase'],
      badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    },
    {
      key: 'cloudPlatforms',
      label: 'Cloud Platforms & DevOps',
      placeholder: 'e.g. AWS, Google Cloud, Azure, Docker, Kubernetes',
      quick: ['AWS', 'Google Cloud', 'Azure', 'Docker', 'Kubernetes', 'CI/CD'],
      badgeClass: 'bg-sky-50 text-sky-900 border-sky-200',
    },
    {
      key: 'toolsAndTechnologies',
      label: 'Tools & Technologies',
      placeholder: 'e.g. Git, GitHub, Postman, Maven, JUnit, Linux',
      quick: ['Git', 'GitHub', 'Postman', 'Maven', 'JUnit', 'Linux'],
      badgeClass: 'bg-slate-100 text-slate-900 border-slate-200',
    },
    {
      key: 'otherSkills',
      label: 'Other Relevant Skills (CS Concepts & Soft Skills)',
      placeholder: 'e.g. Data Structures, Algorithms, REST APIs, Agile, Problem Solving',
      quick: ['Data Structures', 'Algorithms', 'REST APIs', 'Microservices', 'Agile', 'Problem Solving'],
      badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    },
  ];

  const activityCategories: Array<{
    key: keyof AchievementsAndActivities;
    label: string;
    placeholder: string;
  }> = [
    { key: 'workshops', label: 'Technical Workshops', placeholder: 'e.g. Cloud Native Microservices Bootcamp (2024)' },
    { key: 'hackathons', label: 'Hackathons', placeholder: 'e.g. Finalist at Smart India Hackathon' },
    { key: 'competitions', label: 'Competitions', placeholder: 'e.g. Top 5% in ICPC Regional Qualifier' },
    { key: 'leadership', label: 'Leadership Activities', placeholder: 'e.g. Technical Lead, Campus ACM Chapter' },
    { key: 'volunteering', label: 'Volunteering', placeholder: 'e.g. Peer Mentor for First-Year Coding Club' },
    { key: 'other', label: 'Other Achievements', placeholder: 'e.g. Dean’s Merit List 2023–2024' },
  ];

  const currentStepMeta = STEPS[step - 1];
  const StepIcon = currentStepMeta.icon;
  const progressPct = Math.round((step / STEPS.length) * 100);

  return (
    <div className="space-y-6 pb-16">
      {/* Top Builder Header + Draft Controls */}
      <div className="bg-white p-6 rounded-3xl border border-indigo-100 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Option B · Multi-Step Manual Resume Builder
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Build Your Resume With Details
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Progress auto-saves locally in your browser. Evaluates through the same unified ATS scoring engine &amp; generates a downloadable PDF/DOCX resume.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl border border-indigo-200 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Load Fresher Sample
          </button>
          <button
            type="button"
            onClick={() => {
              setValidationErrors([]);
              setStep(1);
              onClear();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50/70 hover:bg-rose-100 rounded-xl border border-rose-200 transition-colors cursor-pointer"
            title="Clear form and delete saved local draft"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Delete / Reset Data
          </button>
        </div>
      </div>

      {/* Step Progress Indicator */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-indigo-100 shadow-2xs space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-900">
            Step <span className="font-mono tabular-nums">{step}</span> of {STEPS.length}: {currentStepMeta.title}
          </span>
          <span className="font-mono font-bold text-indigo-700 tabular-nums">{progressPct}%</span>
        </div>

        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
          {STEPS.map(s => {
            const Icon = s.icon;
            const active = step === s.id;
            const completed = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setValidationErrors([]);
                  setStep(s.id);
                }}
                className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : completed
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{s.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Validation Alert */}
      {validationErrors.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl text-rose-900 text-sm space-y-1">
          <div className="font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            Please complete the required fields:
          </div>
          <ul className="list-disc pl-5 text-xs text-rose-800 space-y-0.5">
            {validationErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={handleFinalSubmit} className="space-y-6">
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-indigo-100 shadow-2xs space-y-6">
          {/* Active Step Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <StepIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{currentStepMeta.title}</h3>
                <p className="text-xs text-slate-500">
                  {step === 6 || step === 8
                    ? 'Optional section — freshers are never penalized for lacking corporate experience.'
                    : 'All entered fields map directly to ATS analysis and your generated resume.'}
                </p>
              </div>
            </div>
          </div>

          {/* STEP 1: A. PERSONAL INFORMATION */}
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.personalInfo.fullName}
                  onChange={e => handlePersonalChange('fullName', e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Professional Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.personalInfo.email}
                  onChange={e => handlePersonalChange('email', e.target.value)}
                  placeholder="e.g. aarav.sharma@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.personalInfo.phone}
                  onChange={e => handlePersonalChange('phone', e.target.value)}
                  placeholder="e.g. +91 9876543210"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    City <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.personalInfo.city}
                    onChange={e => handlePersonalChange('city', e.target.value)}
                    placeholder="e.g. Bengaluru"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">State</label>
                  <input
                    type="text"
                    value={formData.personalInfo.state || ''}
                    onChange={e => handlePersonalChange('state', e.target.value)}
                    placeholder="e.g. Karnataka"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">LinkedIn Profile</label>
                <input
                  type="url"
                  value={formData.personalInfo.linkedInUrl}
                  onChange={e => handlePersonalChange('linkedInUrl', e.target.value)}
                  placeholder="https://linkedin.com/in/yourname"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">GitHub Profile</label>
                <input
                  type="url"
                  value={formData.personalInfo.gitHubUrl}
                  onChange={e => handlePersonalChange('gitHubUrl', e.target.value)}
                  placeholder="https://github.com/yourusername"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Portfolio Website <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="url"
                  value={formData.personalInfo.portfolioUrl || ''}
                  onChange={e => handlePersonalChange('portfolioUrl', e.target.value)}
                  placeholder="https://yourportfolio.dev"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP 2: B. PROFESSIONAL SUMMARY */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Target Job Role</label>
                <input
                  type="text"
                  value={formData.targetRole}
                  onChange={e => setFormData(prev => ({ ...prev, targetRole: e.target.value }))}
                  placeholder="e.g. Software Development Engineer (Backend / Full-Stack)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Career Objective</label>
                <textarea
                  rows={2}
                  value={formData.personalInfo.careerObjective || ''}
                  onChange={e => handlePersonalChange('careerObjective', e.target.value)}
                  placeholder="e.g. Seeking an entry-level Software Engineer role to design scalable REST APIs and cloud-native web applications."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Professional Summary</label>
                <textarea
                  rows={4}
                  value={formData.personalInfo.summary}
                  onChange={e => handlePersonalChange('summary', e.target.value)}
                  placeholder="Highlight your primary programming stack, technical projects, problem-solving strengths, and key focus areas in 2–4 crisp sentences."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none resize-y"
                />
              </div>
            </div>
          )}

          {/* STEP 3: C. EDUCATION (Multiple entries allowed) */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600">
                  Add your current or completed degrees (Bachelor’s, Master’s, Diploma, High School).
                </p>
                <button
                  type="button"
                  onClick={addEducation}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Education
                </button>
              </div>

              {educations.map((edu, idx) => (
                <div key={edu.id || idx} className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                      Education #{idx + 1}
                    </span>
                    {educations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeEducation(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        College / University Name {idx === 0 && <span className="text-rose-500">*</span>}
                      </label>
                      <input
                        type="text"
                        value={edu.collegeName}
                        onChange={e => updateEducation(idx, 'collegeName', e.target.value)}
                        placeholder="e.g. National Institute of Technology (NIT)"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Degree {idx === 0 && <span className="text-rose-500">*</span>}
                      </label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={e => updateEducation(idx, 'degree', e.target.value)}
                        placeholder="e.g. Bachelor of Technology (B.Tech)"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Branch / Specialization {idx === 0 && <span className="text-rose-500">*</span>}
                      </label>
                      <input
                        type="text"
                        value={edu.branch}
                        onChange={e => updateEducation(idx, 'branch', e.target.value)}
                        placeholder="e.g. Computer Science and Engineering"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Current Semester or Graduation Year {idx === 0 && <span className="text-rose-500">*</span>}
                      </label>
                      <input
                        type="text"
                        value={edu.semesterOrGradYear ?? edu.graduationYear}
                        onChange={e => updateEducation(idx, 'semesterOrGradYear', e.target.value)}
                        placeholder="e.g. 2025 or 7th Semester"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        CGPA / Percentage {idx === 0 && <span className="text-rose-500">*</span>}
                      </label>
                      <input
                        type="text"
                        value={edu.score}
                        onChange={e => updateEducation(idx, 'score', e.target.value)}
                        placeholder="e.g. 8.75 CGPA or 86%"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Start Year</label>
                      <input
                        type="text"
                        value={edu.startYear || ''}
                        onChange={e => updateEducation(idx, 'startYear', e.target.value)}
                        placeholder="e.g. 2021"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">End Year</label>
                      <input
                        type="text"
                        value={edu.endYear || ''}
                        onChange={e => updateEducation(idx, 'endYear', e.target.value)}
                        placeholder="e.g. 2025"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STEP 4: D. TECHNICAL SKILLS */}
          {step === 4 && (
            <div className="space-y-6">
              {skillSections.map(sec => {
                const items = (formData.skills[sec.key] as string[] | undefined) || [];
                return (
                  <div key={sec.key} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                      {sec.label}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={skillInputs[sec.key] || ''}
                        onChange={e => setSkillInputs(prev => ({ ...prev, [sec.key]: e.target.value }))}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkillTag(sec.key, skillInputs[sec.key] || '');
                            setSkillInputs(prev => ({ ...prev, [sec.key]: '' }));
                          }
                        }}
                        placeholder={sec.placeholder}
                        className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          addSkillTag(sec.key, skillInputs[sec.key] || '');
                          setSkillInputs(prev => ({ ...prev, [sec.key]: '' }));
                        }}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-slate-500 font-medium">Quick add:</span>
                      {sec.quick.map(q => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => addSkillTag(sec.key, q)}
                          className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-700 text-xs cursor-pointer"
                        >
                          + {q}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {items.map(tag => (
                        <span
                          key={tag}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${sec.badgeClass}`}
                        >
                          <span>{tag}</span>
                          <button
                            type="button"
                            onClick={() => removeSkillTag(sec.key, tag)}
                            className="hover:text-rose-600 font-bold cursor-pointer"
                            aria-label={`Remove ${tag}`}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* STEP 5: E. PROJECTS */}
          {step === 5 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600">
                  Projects prove applied engineering skill—especially valuable for freshers and career switchers.
                </p>
                <button
                  type="button"
                  onClick={addProject}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Project
                </button>
              </div>

              {formData.projects.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl">
                  <p className="text-sm text-slate-500 mb-3">No projects added yet.</p>
                  <button
                    type="button"
                    onClick={addProject}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Your First Project
                  </button>
                </div>
              ) : (
                formData.projects.map((proj, idx) => (
                  <div key={proj.id} className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                        Project #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeProject(proj.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Project Title</label>
                        <input
                          type="text"
                          value={proj.title}
                          onChange={e => updateProject(proj.id, 'title', e.target.value)}
                          placeholder="e.g. Cloud Task Orchestrator"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Your Role</label>
                        <input
                          type="text"
                          value={proj.role || ''}
                          onChange={e => updateProject(proj.id, 'role', e.target.value)}
                          placeholder="e.g. Backend Developer / Solo Creator"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Technologies Used (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={proj.technologies.join(', ')}
                          onChange={e =>
                            updateProject(
                              proj.id,
                              'technologies',
                              e.target.value.split(',').map(t => t.trim()).filter(Boolean)
                            )
                          }
                          placeholder="e.g. Java, Spring Boot, PostgreSQL, Docker"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Project Link / GitHub</label>
                        <input
                          type="url"
                          value={proj.projectLink}
                          onChange={e => updateProject(proj.id, 'projectLink', e.target.value)}
                          placeholder="https://github.com/username/project"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Project Description</label>
                      <textarea
                        rows={3}
                        value={proj.description}
                        onChange={e => updateProject(proj.id, 'description', e.target.value)}
                        placeholder="Describe what you engineered, the architecture, and tools used."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500 resize-y"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Key Achievements <span className="text-slate-400 font-normal">(Quantify metrics if possible)</span>
                      </label>
                      <input
                        type="text"
                        value={proj.achievements || ''}
                        onChange={e => updateProject(proj.id, 'achievements', e.target.value)}
                        placeholder="e.g. Reduced query latency by 32% across 1,500 concurrent requests"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* STEP 6: F. INTERNSHIPS & EXPERIENCE (Optional for Freshers) */}
          {step === 6 && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 cursor-pointer bg-indigo-50 px-3.5 py-2 rounded-xl border border-indigo-200 text-xs font-semibold text-indigo-900">
                  <input
                    type="checkbox"
                    checked={formData.fresher}
                    onChange={e => setFormData(prev => ({ ...prev, fresher: e.target.checked }))}
                    className="rounded text-indigo-600 w-4 h-4"
                  />
                  <span>I am a Fresher / Student (Optional Experience Mode)</span>
                </label>

                <button
                  type="button"
                  onClick={addExperience}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Internship / Work Experience
                </button>
              </div>

              {formData.fresher && (
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-emerald-900 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Fresher Fairness Active:</strong> Leaving corporate experience blank will not penalize your score. Your projects, coursework, and technical activities are evaluated directly.
                  </span>
                </div>
              )}

              {formData.experiences.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl text-sm text-slate-500">
                  No internships or work experience added (Optional for freshers).
                </div>
              ) : (
                formData.experiences.map((exp, idx) => (
                  <div key={exp.id} className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                        Experience #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeExperience(exp.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
                        <input
                          type="text"
                          value={exp.companyName}
                          onChange={e => updateExperience(exp.id, 'companyName', e.target.value)}
                          placeholder="e.g. Acme Tech"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Job Title</label>
                        <input
                          type="text"
                          value={exp.jobRole}
                          onChange={e => updateExperience(exp.id, 'jobRole', e.target.value)}
                          placeholder="e.g. Software Engineer Intern"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Duration</label>
                        <input
                          type="text"
                          value={exp.duration}
                          onChange={e => updateExperience(exp.id, 'duration', e.target.value)}
                          placeholder="e.g. May 2024 – Aug 2024"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Responsibilities</label>
                      <textarea
                        rows={2}
                        value={exp.description}
                        onChange={e => updateExperience(exp.id, 'description', e.target.value)}
                        placeholder="e.g. Implemented REST API services in Spring Boot and wrote JUnit integration tests."
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500 resize-y"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Achievements</label>
                      <input
                        type="text"
                        value={exp.achievements || ''}
                        onChange={e => updateExperience(exp.id, 'achievements', e.target.value)}
                        placeholder="e.g. Automated regression pipeline reducing release QA time by 40%"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* STEP 7: G. CERTIFICATIONS */}
          {step === 7 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600">
                  List verified technical certifications, cloud credentials, or specialized courses.
                </p>
                <button
                  type="button"
                  onClick={addCertification}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Certification
                </button>
              </div>

              {formData.certifications.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl text-sm text-slate-500">
                  No certifications added yet (Optional).
                </div>
              ) : (
                formData.certifications.map((cert, idx) => (
                  <div key={cert.id} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-800 uppercase">Certification #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeCertification(cert.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Certification Name</label>
                        <input
                          type="text"
                          value={cert.name}
                          onChange={e => updateCertification(cert.id, 'name', e.target.value)}
                          placeholder="e.g. AWS Certified Cloud Practitioner"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Issuing Organization</label>
                        <input
                          type="text"
                          value={cert.issuingOrganization}
                          onChange={e => updateCertification(cert.id, 'issuingOrganization', e.target.value)}
                          placeholder="e.g. Amazon Web Services"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Completion Date</label>
                        <input
                          type="text"
                          value={cert.completionDate ?? cert.year}
                          onChange={e => {
                            updateCertification(cert.id, 'completionDate', e.target.value);
                            updateCertification(cert.id, 'year', e.target.value);
                          }}
                          placeholder="e.g. Aug 2024"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Credential Link</label>
                        <input
                          type="url"
                          value={cert.credentialLink || ''}
                          onChange={e => updateCertification(cert.id, 'credentialLink', e.target.value)}
                          placeholder="https://verify.credential.org/..."
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* STEP 8: H. ACHIEVEMENTS, ACTIVITIES & TARGET JOB DESCRIPTION */}
          {step === 8 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activityCategories.map(cat => {
                  const list = activities[cat.key] || [];
                  return (
                    <div key={cat.key} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2.5">
                      <label className="block text-xs font-bold text-slate-800">{cat.label}</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={activityInputs[cat.key]}
                          onChange={e => setActivityInputs(prev => ({ ...prev, [cat.key]: e.target.value }))}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addActivityItem(cat.key, activityInputs[cat.key]);
                              setActivityInputs(prev => ({ ...prev, [cat.key]: '' }));
                            }
                          }}
                          placeholder={cat.placeholder}
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            addActivityItem(cat.key, activityInputs[cat.key]);
                            setActivityInputs(prev => ({ ...prev, [cat.key]: '' }));
                          }}
                          className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                      {list.length > 0 && (
                        <ul className="space-y-1">
                          {list.map(item => (
                            <li
                              key={item}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700"
                            >
                              <span>{item}</span>
                              <button
                                type="button"
                                onClick={() => removeActivityItem(cat.key, item)}
                                className="text-slate-400 hover:text-rose-600 font-bold cursor-pointer"
                              >
                                ×
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Target Job Description Field */}
              {onJobDescriptionChange && (
                <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-200/90 space-y-3">
                  <div className="flex items-center justify-between">
                    <label htmlFor="manual-jd-input" className="text-sm font-bold text-slate-900">
                      Paste Your Target Job Description <span className="text-xs font-normal text-slate-500">(Recommended for ATS Match)</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => onJobDescriptionChange(SAMPLE_TARGET_JD)}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      Insert Sample JD
                    </button>
                  </div>
                  <textarea
                    id="manual-jd-input"
                    rows={5}
                    value={jobDescription || ''}
                    onChange={e => onJobDescriptionChange(e.target.value)}
                    placeholder="Paste the job description you want to apply for. ResumePro AI will compute Relevant Skills Match, Missing Required Skills, Keyword Match, and Job Role Compatibility. Leave blank for General Resume Quality Score."
                    className="w-full px-4 py-3 rounded-xl border border-indigo-200 bg-white text-sm outline-none focus:border-indigo-500 resize-y"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Personal contact identifiers (name, email, phone, URLs) are redacted before any AI coaching step.</span>
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer (Back / Next / Submit) */}
          <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrevStep}
              disabled={step === 1}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous Step
            </button>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {step < 8 && (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm shadow-xs cursor-pointer"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-xs sm:text-sm shadow-sm transition-all cursor-pointer disabled:opacity-60 ${
                  step === 8
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Analyzing Resume...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>{submitLabel}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
