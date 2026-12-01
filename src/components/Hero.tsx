import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FileSearch,
  Sparkles,
  Target,
  FileText,
  GitCompare,
  SpellCheck,
  Compass,
  UploadCloud,
  Cpu,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  Zap,
  Layout,
  SlidersHorizontal,
  Code2,
} from 'lucide-react';

interface HeroProps {
  onStartAtsAnalyzer: () => void;
  onStartProfileForm: () => void;
  onOpenResumeBuilder: () => void;
  onExploreCode: () => void;
}

const DEMO_SCENARIOS = {
  swe: {
    label: 'Software Engineer (Demo)',
    overall: 85,
    ats: 92,
    skills: 88,
    formatting: 90,
    experience: 82,
    suggestions: [
      'Add Spring Boot microservices metrics (latency or throughput gains).',
      'Include Docker & CI/CD keywords to match target backend role.',
      'Quantify test coverage percentage in project bullet #2.',
    ],
    strengths: [
      'Clear Contact Header with verified GitHub & LinkedIn links',
      'Strong technical keyword coverage across Java, SQL & REST APIs',
      'Consistent action-verb bullet structure with scannable layout',
    ],
    weaknesses: [
      'Missing explicit mention of containerization (Docker/Kubernetes)',
      'Project #2 lacks quantified outcome metrics or user scale',
    ],
  },
  analyst: {
    label: 'Data Analyst (Demo)',
    overall: 78,
    ats: 84,
    skills: 80,
    formatting: 86,
    experience: 72,
    suggestions: [
      'Highlight SQL query optimization and dashboard adoption metrics.',
      'Add missing Tableau & A/B Testing keywords from job description.',
      'Standardize date formatting across internship entries.',
    ],
    strengths: [
      'Clean single-page structure with zero parsing blockers',
      'Strong Python, Pandas, and Excel analytical competencies',
      'Relevant academic capstone project with clear business objective',
    ],
    weaknesses: [
      'Missing BI visualization tool keywords requested in target JD',
      'Summary section can be tightened to 2 focused sentences',
    ],
  },
};

export const Hero: React.FC<HeroProps> = ({
  onStartAtsAnalyzer,
  onStartProfileForm,
  onOpenResumeBuilder,
  onExploreCode,
}) => {
  const [heroDemoKey, setHeroDemoKey] = useState<'swe' | 'analyst'>('swe');
  const [previewTab, setPreviewTab] = useState<'swe' | 'analyst'>('swe');

  const heroDemo = DEMO_SCENARIOS[heroDemoKey];
  const previewDemo = DEMO_SCENARIOS[previewTab];

  // SVG Ring calculation for hero preview
  const heroRadius = 46;
  const heroCircumference = 2 * Math.PI * heroRadius;
  const heroOffset = heroCircumference - (heroDemo.overall / 100) * heroCircumference;

  // SVG Ring calculation for sample dashboard section
  const dashRadius = 64;
  const dashCircumference = 2 * Math.PI * dashRadius;
  const dashOffset = dashCircumference - (previewDemo.overall / 100) * dashCircumference;

  const features = [
    {
      icon: Award,
      title: 'AI Resume Scoring',
      desc: 'Evaluate your resume against a transparent 100-mark rubric covering content, structure, and role alignment.',
      action: onStartAtsAnalyzer,
    },
    {
      icon: FileSearch,
      title: 'ATS Compatibility Checker',
      desc: 'Upload PDF or DOCX files to verify parser readability, section headings, and contact extraction.',
      action: onStartAtsAnalyzer,
    },
    {
      icon: Sparkles,
      title: 'Resume Improvement Suggestions',
      desc: 'Receive concrete, line-level guidance on action verbs, quantified impact, and missing credentials.',
      action: onStartAtsAnalyzer,
    },
    {
      icon: Target,
      title: 'Skills Gap Analysis',
      desc: 'Spot technical skills and domain terms requested in target roles that are missing from your resume.',
      action: onStartAtsAnalyzer,
    },
    {
      icon: FileText,
      title: 'Professional Resume Builder',
      desc: 'Build a clean, recruiter-ready resume from structured inputs and download it as a print-ready PDF.',
      action: onOpenResumeBuilder,
    },
    {
      icon: GitCompare,
      title: 'Job Description Matching',
      desc: 'Compare your actual resume text directly against any job posting for accurate keyword match scoring.',
      action: onStartAtsAnalyzer,
    },
    {
      icon: SpellCheck,
      title: 'Grammar and Language Improvement',
      desc: 'Replace passive phrasing with strong engineering verbs and concise, achievement-focused bullets.',
      action: onStartProfileForm,
    },
    {
      icon: Compass,
      title: 'Personalized Career Recommendations',
      desc: 'Discover complementary tools, frameworks, and certifications aligned with your target career path.',
      action: onStartProfileForm,
    },
  ];

  return (
    <div className="space-y-20 sm:space-y-28 pb-20">
      
      {/* 2. HERO SECTION */}
      <section
        id="home"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F4F1FF] via-[#F9F8FF] to-[#EEF2FF] border border-indigo-100/90 px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-20"
      >
        {/* Subtle Ambient Background Accents */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-indigo-700">
              AI-Powered Resume &amp; ATS Analysis Platform
            </p>

            <h1
              className="font-extrabold tracking-tight text-slate-900 leading-[1.12] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              Your Dream Career Starts With a Better Resume.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Unlock your career potential with AI-powered resume analysis. Get instant feedback, improve your resume, identify skill gaps and stand out to recruiters.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onStartAtsAnalyzer}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm sm:text-base shadow-md shadow-indigo-600/20 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <span>Analyze My Resume</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#features"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/90 hover:bg-white border border-indigo-200 text-slate-800 font-semibold text-sm sm:text-base transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap"
              >
                <span>Explore Features</span>
              </a>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
              <span>PDF &amp; DOCX Upload</span>
              <span aria-hidden="true">·</span>
              <span>Job Description Matching</span>
              <span aria-hidden="true">·</span>
              <span>Built-in Resume Builder</span>
            </div>
          </div>

          {/* Right Interactive Dashboard Preview Mockup */}
          <div className="lg:col-span-6">
            <div className="bg-white/85 backdrop-blur-md rounded-2xl border border-indigo-100 shadow-xl shadow-indigo-900/5 p-5 sm:p-7 space-y-5">
              
              {/* Preview Top Header + Interactive Role Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <div className="text-xs font-semibold text-slate-900">Resume Analysis Preview</div>
                  <div className="text-[11px] text-slate-500">Sample interactive evaluation</div>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-100/90 rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => setHeroDemoKey('swe')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      heroDemoKey === 'swe'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Software Eng
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroDemoKey('analyst')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      heroDemoKey === 'analyst'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Data Analyst
                  </button>
                </div>
              </div>

              {/* Score Ring + Key Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                
                {/* Animated Score Progress Circle */}
                <div className="sm:col-span-5 flex flex-col items-center justify-center p-4 rounded-xl bg-gradient-to-b from-indigo-50/70 to-violet-50/40 border border-indigo-100/80">
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 112 112">
                      <circle
                        cx="56"
                        cy="56"
                        r={heroRadius}
                        stroke="#E0E7FF"
                        strokeWidth="9"
                        fill="transparent"
                      />
                      <circle
                        cx="56"
                        cy="56"
                        r={heroRadius}
                        stroke="#4F46E5"
                        strokeWidth="9"
                        strokeDasharray={heroCircumference}
                        strokeDashoffset={heroOffset}
                        strokeLinecap="round"
                        fill="transparent"
                        style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                        {heroDemo.overall}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">/ 100</span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs font-semibold text-slate-800">
                    Resume Score: <span className="font-mono tabular-nums">{heroDemo.overall}/100</span>
                  </div>
                </div>

                {/* ATS & Skills Bars */}
                <div className="sm:col-span-7 space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">ATS Compatibility</span>
                      <span className="font-mono font-bold text-emerald-700 tabular-nums">
                        {heroDemo.ats}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${heroDemo.ats}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">Skills Match</span>
                      <span className="font-mono font-bold text-indigo-700 tabular-nums">
                        {heroDemo.skills}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                        style={{ width: `${heroDemo.skills}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">Formatting &amp; Structure</span>
                      <span className="font-mono font-bold text-violet-700 tabular-nums">
                        {heroDemo.formatting}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-violet-500 rounded-full transition-all duration-500"
                        style={{ width: `${heroDemo.formatting}%` }}
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Improvement Suggestions Preview */}
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="text-xs font-semibold text-slate-800">Improvement Suggestions</div>
                <ul className="space-y-2">
                  {heroDemo.suggestions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* 3. TRUST / CAPABILITIES BAR */}
      <section aria-label="Core platform highlights" className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Cpu,
              title: 'AI-Powered Resume Analysis',
              sub: 'Evaluates text clarity, impact verbs, and role keywords',
            },
            {
              icon: Zap,
              title: 'Instant Feedback',
              sub: 'Upload PDF or DOCX and view diagnostics in seconds',
            },
            {
              icon: FileSearch,
              title: 'ATS-Friendly Suggestions',
              sub: 'Structured checks aligned with modern applicant trackers',
            },
            {
              icon: Sparkles,
              title: 'Personalized Recommendations',
              sub: 'Tailored skill gap & rewrite advice for your target job',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-indigo-100/80 p-5 flex items-start gap-3.5 shadow-2xs"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{item.title}</h2>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURES SECTION */}
      <section id="features" className="scroll-mt-24 max-w-6xl mx-auto space-y-10">
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Platform Features
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 text-balance">
            Everything you need to build an interview-ready resume
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            From real PDF and DOCX parsing to side-by-side job description matching and PDF generation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={feat.action}
                className="text-left bg-white p-6 rounded-2xl border border-indigo-100/90 hover:border-indigo-300 shadow-2xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 group cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-150">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{feat.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 opacity-85 group-hover:opacity-100">
                  <span>Try tool</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section id="how-it-works" className="scroll-mt-24 max-w-6xl mx-auto">
        <div className="bg-white rounded-3xl border border-indigo-100/90 p-8 sm:p-12 shadow-xs">
          <div className="max-w-xl mx-auto text-center space-y-2.5 mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              How It Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Three clear steps to a stronger resume
            </h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-7 left-[18%] right-[18%] h-px bg-gradient-to-r from-indigo-200 via-violet-300 to-indigo-200 pointer-events-none" />

            {[
              {
                step: 'Step 1',
                title: 'Enter Your Details',
                desc: 'Upload your PDF or DOCX resume along with a target job description, or fill out the structured profile builder.',
                icon: UploadCloud,
              },
              {
                step: 'Step 2',
                title: 'AI Analyzes Your Resume',
                desc: 'Our engine extracts real text, checks ATS formatting structure, and evaluates 6 weighted ATS scoring criteria.',
                icon: Cpu,
              },
              {
                step: 'Step 3',
                title: 'Get Your Score and Improve',
                desc: 'Review matched and missing keywords, apply improvement suggestions, and export a clean PDF or DOCX resume.',
                icon: TrendingUp,
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="relative flex flex-col items-center text-center space-y-3 px-2">
                  <div className="relative z-10 w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-indigo-600">{item.step}</span>
                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-xs">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. RESUME SCORE PREVIEW (CLEARLY LABELED SAMPLE / DEMO DATA) */}
      <section className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Sample Analysis Dashboard · Demo Data
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              See what your detailed ATS report looks like
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Below is an illustrative sample evaluation using demo data. Upload your own PDF or DOCX resume to compute real scores from your actual content.
            </p>
          </div>

          {/* Demo switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-medium self-start">
            <button
              type="button"
              onClick={() => setPreviewTab('swe')}
              className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                previewTab === 'swe' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Software Engineer (Demo)
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab('analyst')}
              className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                previewTab === 'analyst' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Data Analyst (Demo)
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-indigo-100/90 shadow-sm p-6 sm:p-8 space-y-8">
          
          {/* Top Metrics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-8 border-b border-slate-100">
            
            {/* Overall Circular Gauge */}
            <div className="lg:col-span-4 flex flex-col items-center text-center">
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 150 150">
                  <circle cx="75" cy="75" r={dashRadius} stroke="#EEF2FF" strokeWidth="11" fill="transparent" />
                  <circle
                    cx="75"
                    cy="75"
                    r={dashRadius}
                    stroke="#4F46E5"
                    strokeWidth="11"
                    strokeDasharray={dashCircumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    fill="transparent"
                    style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="font-mono text-4xl font-extrabold text-slate-900 tabular-nums">
                    {previewDemo.overall}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">Overall Score / 100</span>
                </div>
              </div>
              <span className="mt-2 text-xs font-medium text-slate-500">
                Sample Demo Output · Not your personal score
              </span>
            </div>

            {/* 4 Sub-score Progress Bars */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                { label: 'ATS Score', value: previewDemo.ats, color: 'bg-emerald-500' },
                { label: 'Skills Score', value: previewDemo.skills, color: 'bg-indigo-600' },
                { label: 'Formatting Score', value: previewDemo.formatting, color: 'bg-violet-500' },
                { label: 'Experience Score', value: previewDemo.experience, color: 'bg-sky-500' },
              ].map((bar, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{bar.label}</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">{bar.value}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-slate-100">
                    <div
                      className={`h-full rounded-full ${bar.color} transition-all duration-500`}
                      style={{ width: `${bar.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* Strengths, Weaknesses & Improvement Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Strengths (Demo)</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {previewDemo.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">·</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-800">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Weaknesses (Demo)</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {previewDemo.weaknesses.map((w, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-600 font-bold">·</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-indigo-900">
                <Lightbulb className="w-4 h-4 text-indigo-600" />
                <span>Recommendations (Demo)</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {previewDemo.suggestions.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-indigo-600 font-bold">·</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              Ready to get real numbers for your own PDF or DOCX resume?
            </span>
            <button
              type="button"
              onClick={onStartAtsAnalyzer}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <span>Analyze Your Own Resume</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </section>

      {/* 7. WHY CHOOSE RESUMEPRO AI? */}
      <section id="about" className="scroll-mt-24 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-gradient-to-br from-white to-indigo-50/50 rounded-3xl border border-indigo-100 p-8 sm:p-12">
          
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Why Choose ResumePro AI
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              Built for clarity, fairness, and practical results
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Whether you are a college fresher applying for your first role or an experienced engineer tailoring a resume to a specific job description, ResumePro AI keeps every metric transparent.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onStartProfileForm}
                className="px-4 py-2.5 rounded-xl bg-white border border-indigo-200 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer"
              >
                Open Profile Builder
              </button>
              <button
                type="button"
                onClick={onExploreCode}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Code2 className="w-3.5 h-3.5 text-indigo-600" />
                Java Spring Boot Source
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: Layout,
                title: 'Beginner-friendly interface',
                desc: 'Clear guided sections and plain-language feedback designed for students and professionals alike.',
              },
              {
                icon: Zap,
                title: 'Fast AI-powered analysis',
                desc: 'Extract text from PDF or DOCX resumes and receive structured scoring within seconds.',
              },
              {
                icon: SlidersHorizontal,
                title: 'Actionable feedback',
                desc: 'Exact missing keywords, missing job skills, and formatting fixes — never vague filler.',
              },
              {
                icon: FileText,
                title: 'Easy resume improvement',
                desc: 'Edit your profile anytime, switch clean templates, and download an updated PDF.',
              },
              {
                icon: ShieldCheck,
                title: 'Privacy-conscious design',
                desc: 'Resumes are processed in memory with zero public sharing and server-side API key protection.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className={`p-5 rounded-2xl bg-white border border-indigo-100/80 space-y-2 ${
                    idx === 4 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-indigo-600 shrink-0" />
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 8. CALL TO ACTION SECTION */}
      <section className="max-w-5xl mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 px-6 py-12 sm:px-12 sm:py-16 text-center text-white shadow-xl shadow-indigo-900/10 space-y-5">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
            Don&apos;t Just Apply. Stand Out.
          </h2>
          <p className="max-w-xl mx-auto text-indigo-100 text-sm sm:text-base leading-relaxed">
            Take the first step towards your dream job with a smarter, stronger resume.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartAtsAnalyzer}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-sm sm:text-base shadow-md transition-all duration-150 hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Analyze My Resume Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
