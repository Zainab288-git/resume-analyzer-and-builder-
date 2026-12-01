import React, { useState, useEffect } from 'react';
import { Navbar, AppView } from './components/Navbar';
import { Hero } from './components/Hero';
import { TwoModeAnalyzer } from './components/TwoModeAnalyzer';
import { ResumeForm } from './components/ResumeForm';
import { ResultsDashboard } from './components/ResultsDashboard';
import { ResumePreview } from './components/ResumePreview';
import { JavaCodeViewer } from './components/JavaCodeViewer';
import { AuthModal } from './components/AuthModal';
import { InfoModal, InfoModalType } from './components/InfoModal';
import { ResumeData, AnalysisResponse, UserAccount } from './types/resume';
import { calculateResumeScore } from './services/scoringEngine';
import { downloadSpringBootProjectZip } from './services/zipExporter';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  FileText,
  BarChart3,
  Eye,
  Code2,
  Download,
} from 'lucide-react';

const DRAFT_STORAGE_KEY = 'resumepro_manual_draft_v2';

const INITIAL_FORM_DATA: ResumeData = {
  personalInfo: {
    fullName: '',
    email: '',
    phone: '',
    city: '',
    state: '',
    linkedInUrl: '',
    gitHubUrl: '',
    portfolioUrl: '',
    careerObjective: '',
    summary: '',
  },
  education: {
    id: 'edu-1',
    collegeName: '',
    degree: '',
    branch: '',
    graduationYear: '',
    semesterOrGradYear: '',
    startYear: '',
    endYear: '',
    score: '',
  },
  educations: [
    {
      id: 'edu-1',
      collegeName: '',
      degree: '',
      branch: '',
      graduationYear: '',
      semesterOrGradYear: '',
      startYear: '',
      endYear: '',
      score: '',
    },
  ],
  skills: {
    programmingLanguages: [],
    frameworks: [],
    technicalSkills: [],
    databases: [],
    cloudPlatforms: [],
    toolsAndTechnologies: [],
    otherSkills: [],
    softSkills: [],
  },
  projects: [],
  experiences: [],
  certifications: [],
  achievementsAndActivities: {
    workshops: [],
    hackathons: [],
    competitions: [],
    leadership: [],
    volunteering: [],
    other: [],
  },
  fresher: true,
  targetRole: 'Software Development Engineer',
};

const SAMPLE_FRESHER_DATA: ResumeData = {
  personalInfo: {
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    phone: '+91 9876543210',
    city: 'Bengaluru',
    state: 'Karnataka',
    linkedInUrl: 'https://linkedin.com/in/aaravsharma-dev',
    gitHubUrl: 'https://github.com/aaravsharma-code',
    portfolioUrl: 'https://aaravsharma.dev',
    careerObjective:
      'Seeking an entry-level Software Development Engineer role where I can build scalable backend APIs and responsive web interfaces.',
    summary:
      'Aspiring Full-Stack Software Engineer with strong problem-solving abilities, proficient in Java, Spring Boot, and modern web architectures.',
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
    softSkills: ['Problem Solving', 'Team Collaboration', 'Communication'],
  },
  projects: [
    {
      id: 'p1',
      title: 'Cloud-Based Task Orchestrator',
      role: 'Backend Lead Developer',
      description:
        'Engineered a distributed task queue system handling 1,500+ simulated concurrent events with Spring Boot and PostgreSQL, cutting API latency by 32%.',
      technologies: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker', 'Redis'],
      projectLink: 'https://github.com/aaravsharma-code/task-orchestrator',
      achievements: 'Reduced median task dispatch latency by 32% under JMeter stress testing.',
    },
    {
      id: 'p2',
      title: 'Real-Time E-Commerce Inventory Portal',
      role: 'Full-Stack Developer',
      description:
        'Built an interactive inventory dashboard utilizing React and Spring Data JPA. Designed normalized database schemas and implemented JWT authentication for 500+ registered mock users.',
      technologies: ['React', 'TypeScript', 'Spring Boot', 'PostgreSQL', 'JWT'],
      projectLink: 'https://github.com/aaravsharma-code/ecommerce-portal',
      achievements: 'Achieved 88% unit test coverage using JUnit and Mockito.',
    },
    {
      id: 'p3',
      title: 'AlgoVisualizer Interactive Learning Tool',
      role: 'Solo Developer',
      description:
        "Developed a browser-based algorithmic visualizer illustrating Dijkstra's, BFS, DFS, and sorting algorithms for 250+ computer science students.",
      technologies: ['JavaScript', 'HTML5', 'CSS3'],
      projectLink: 'https://aaravsharma.dev/algo-visualizer',
      achievements: 'Adopted across 4 campus algorithms study sessions.',
    },
  ],
  experiences: [],
  certifications: [
    {
      id: 'c1',
      name: 'Oracle Certified Associate: Java SE Programmer',
      issuingOrganization: 'Oracle',
      year: '2024',
      completionDate: 'May 2024',
      credentialLink: 'https://education.oracle.com/verify',
    },
    {
      id: 'c2',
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
    competitions: ['Top 5% in LeetCode Biweekly Contest'],
    leadership: ['Technical Coordinator, Campus ACM Chapter'],
    volunteering: ['Peer Mentor for First-Year Java & DSA Club'],
    other: [],
  },
  fresher: true,
  targetRole: 'Software Development Engineer (SDE I)',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AppView>('home');
  const [atsDefaultMode, setAtsDefaultMode] = useState<'upload' | 'manual'>('upload');

  const [formData, setFormData] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as ResumeData;
      }
    } catch {
      // ignore storage errors
    }
    return SAMPLE_FRESHER_DATA;
  });

  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(() =>
    calculateResumeScore(SAMPLE_FRESHER_DATA)
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auth modal & session state
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('resumepro_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);

  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
  }, []);

  // Auto-save manual resume builder draft locally
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formData));
    } catch {
      // ignore storage quota errors
    }
  }, [formData]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const handleNavigateSection = (sectionId: string) => {
    if (activeTab !== 'home') {
      setActiveTab('home');
      setTimeout(() => {
        if (sectionId === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const openWorkspace = (view: AppView, preferredAtsMode?: 'upload' | 'manual') => {
    if (preferredAtsMode) setAtsDefaultMode(preferredAtsMode);
    setActiveTab(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadSample = async () => {
    try {
      const res = await fetch('/api/resume/sample');
      if (res.ok) {
        const data = await res.json();
        setFormData(data);
      } else {
        setFormData(SAMPLE_FRESHER_DATA);
      }
    } catch {
      setFormData(SAMPLE_FRESHER_DATA);
    }
    showToast('Loaded sample fresher profile successfully.');
  };

  const handleClearForm = () => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setFormData(INITIAL_FORM_DATA);
    showToast('Saved resume draft deleted and form reset.');
  };

  const handleAnalyze = async (dataToAnalyze: ResumeData) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/resume/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToAnalyze),
      });

      if (response.ok) {
        const result = await response.json();
        setAnalysis(result);
      } else {
        const localResult = calculateResumeScore(dataToAnalyze);
        setAnalysis(localResult);
      }
    } catch {
      const localResult = calculateResumeScore(dataToAnalyze);
      setAnalysis(localResult);
    } finally {
      setIsLoading(false);
      openWorkspace('results');
      showToast('Resume evaluated out of 100 marks.');
    }
  };

  const handleDownloadZip = async () => {
    try {
      await downloadSpringBootProjectZip();
      showToast('Downloaded Java Spring Boot project (.zip).');
    } catch {
      showToast('Failed to generate zip archive.');
    }
  };

  const handleAuthSuccess = (acc: UserAccount) => {
    setUser(acc);
    localStorage.setItem('resumepro_current_user', JSON.stringify(acc));
    showToast(`Signed in as ${acc.name}`);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('resumepro_current_user');
    showToast('Signed out.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#F7F5FF] via-[#FAF9FF] to-white text-slate-800">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="no-print fixed top-20 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        onNavigateSection={handleNavigateSection}
        onStartAnalyzing={() => openWorkspace('ats', 'upload')}
        user={user}
        onOpenAuth={mode => {
          setAuthModalMode(mode);
          setAuthModalOpen(true);
        }}
        onLogout={handleLogout}
      />

      {/* Workspace Sub-Navigation Ribbon (shown inside Analyzer / Builder / Code views) */}
      {activeTab !== 'home' && (
        <div className="no-print bg-white/90 border-b border-indigo-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl overflow-x-auto text-xs font-medium">
              <button
                type="button"
                onClick={() => openWorkspace('ats', 'upload')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'ats'
                    ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileSearch className="w-3.5 h-3.5" />
                Two-Mode ATS Analyzer
              </button>
              <button
                type="button"
                onClick={() => openWorkspace('form')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'form'
                    ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Manual Builder
              </button>
              <button
                type="button"
                onClick={() => openWorkspace('results')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'results'
                    ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Profile Dashboard
              </button>
              <button
                type="button"
                onClick={() => openWorkspace('preview')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'preview'
                    ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                ATS Resume (PDF/DOCX)
              </button>
              <button
                type="button"
                onClick={() => openWorkspace('javacode')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'javacode'
                    ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                Java Backend
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-semibold text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download Java Project (.zip)
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {activeTab === 'home' && (
          <Hero
            onStartAtsAnalyzer={() => openWorkspace('ats', 'upload')}
            onStartProfileForm={() => openWorkspace('ats', 'manual')}
            onOpenResumeBuilder={() => openWorkspace('preview')}
            onExploreCode={() => openWorkspace('javacode')}
          />
        )}

        {activeTab === 'ats' && (
          <TwoModeAnalyzer
            initialMode={atsDefaultMode}
            formData={formData}
            setFormData={setFormData}
            onLoadSample={handleLoadSample}
            onClearData={handleClearForm}
            onNotify={showToast}
          />
        )}

        {activeTab === 'form' && (
          <ResumeForm
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleAnalyze}
            isLoading={isLoading}
            onLoadSample={handleLoadSample}
            onClear={handleClearForm}
          />
        )}

        {activeTab === 'results' &&
          (analysis ? (
            <ResultsDashboard
              analysis={analysis}
              onEditResume={() => openWorkspace('form')}
              onPreviewResume={() => openWorkspace('preview')}
              onViewJavaCode={() => openWorkspace('javacode')}
            />
          ) : (
            <div className="max-w-md mx-auto text-center py-20 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mx-auto">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">No Profile Analysis Yet</h2>
              <p className="text-slate-600 text-sm">
                Submit the manual builder form or upload a resume in the Two-Mode Analyzer to view your score breakdown.
              </p>
              <button
                type="button"
                onClick={() => openWorkspace('ats', 'manual')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm cursor-pointer"
              >
                <span>Open Resume Builder</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}

        {activeTab === 'preview' && (
          <ResumePreview
            data={formData}
            onEdit={() => openWorkspace('ats', 'manual')}
            onUpdateData={setFormData}
          />
        )}

        {activeTab === 'javacode' && <JavaCodeViewer onDownloadZip={handleDownloadZip} />}
      </main>

      {/* FOOTER */}
      <footer className="no-print mt-auto bg-white border-t border-indigo-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start pb-8 border-b border-slate-100">
            <div className="md:col-span-5 space-y-3">
              <button
                type="button"
                onClick={() => handleNavigateSection('home')}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <path d="m9 15 2 2 4-4" />
                  </svg>
                </div>
                <span className="text-lg font-extrabold tracking-tight text-slate-900">
                  ResumePro <span className="text-indigo-600">AI</span>
                </span>
              </button>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm leading-relaxed">
                AI-powered resume evaluation, PDF/DOCX ATS compatibility checking, multi-step resume builder, and ATS-friendly PDF/DOCX export.
              </p>
            </div>

            <div className="md:col-span-7 flex flex-wrap gap-x-8 gap-y-3 md:justify-end text-sm font-medium text-slate-600">
              <button
                type="button"
                onClick={() => handleNavigateSection('about')}
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => handleNavigateSection('features')}
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => setInfoModal('contact')}
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => setInfoModal('privacy')}
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setInfoModal('terms')}
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                Terms and Conditions
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <span>© {new Date().getFullYear()} ResumePro AI. All rights reserved.</span>
            <span>Scores are heuristic estimates and do not guarantee employer ATS selection.</span>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />
    </div>
  );
}
