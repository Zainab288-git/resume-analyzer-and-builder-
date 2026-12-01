import React from 'react';
import { 
  Award, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Lightbulb, 
  Cpu, 
  ShieldAlert, 
  FileText, 
  ArrowRight, 
  Edit3, 
  Download, 
  Sparkles,
  TrendingUp,
  Percent,
  Check
} from 'lucide-react';
import { AnalysisResponse } from '../types/resume';

interface ResultsDashboardProps {
  analysis: AnalysisResponse;
  onEditResume: () => void;
  onPreviewResume: () => void;
  onViewJavaCode: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  analysis,
  onEditResume,
  onPreviewResume,
  onViewJavaCode,
}) => {
  const { scoreBreakdown } = analysis;
  const total = scoreBreakdown.totalScore;
  const atsScore = scoreBreakdown.atsCompatibilityScore;

  // Score tier colors
  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'Excellent':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          ring: '#10B981',
          text: 'text-emerald-700',
          gradient: 'from-emerald-500 to-teal-600',
          label: 'Excellent (80–100)'
        };
      case 'Good':
        return {
          bg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
          ring: '#6366F1',
          text: 'text-indigo-700',
          gradient: 'from-purple-600 to-indigo-600',
          label: 'Good (60–79)'
        };
      case 'Needs Improvement':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-200',
          ring: '#F59E0B',
          text: 'text-amber-700',
          gradient: 'from-amber-500 to-orange-500',
          label: 'Needs Improvement (40–59)'
        };
      default:
        return {
          bg: 'bg-rose-50 text-rose-800 border-rose-200',
          ring: '#EF4444',
          text: 'text-rose-700',
          gradient: 'from-rose-500 to-red-600',
          label: 'Poor (0–39)'
        };
    }
  };

  const tierInfo = getTierBadge(scoreBreakdown.performanceTier);

  // SVG circular calculation
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (total / 100) * circumference;

  const categories = [
    { label: 'Personal Information', score: scoreBreakdown.personalInfoScore, max: scoreBreakdown.personalInfoMax, desc: 'Contact details, GitHub & LinkedIn' },
    { label: 'Education Credentials', score: scoreBreakdown.educationScore, max: scoreBreakdown.educationMax, desc: 'College, degree, specialization & CGPA' },
    { label: 'Technical Skills Matrix', score: scoreBreakdown.technicalSkillsScore, max: scoreBreakdown.technicalSkillsMax, desc: 'Programming languages, tools & soft skills' },
    { label: 'Technical Projects', score: scoreBreakdown.projectsScore, max: scoreBreakdown.projectsMax, desc: 'Portfolio depth, descriptions & links' },
    { label: 'Experience / Fresher Rigor', score: scoreBreakdown.experienceScore, max: scoreBreakdown.experienceMax, desc: 'Internships or academic project fairness' },
    { label: 'Certifications', score: scoreBreakdown.certificationsScore, max: scoreBreakdown.certificationsMax, desc: 'Industry credentials & recognized providers' },
    { label: 'Professional Presentation', score: scoreBreakdown.presentationScore, max: scoreBreakdown.presentationMax, desc: 'Action verbs, formatting & summary' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-8 animate-fade-in">
      
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-purple-100 shadow-xs">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-wider text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
            Analysis Complete
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            Resume Scoring & ATS Audit
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm mt-0.5">
            Evaluated by ResumePro Java Spring Boot algorithm • Total scale: 100 marks
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onEditResume}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 text-slate-700 font-semibold text-xs transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5 text-purple-600" />
            Edit Information
          </button>
          <button
            onClick={onPreviewResume}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-xs shadow-xs transition-all"
          >
            <FileText className="w-4 h-4" />
            Preview & Download PDF
          </button>
        </div>
      </div>

      {/* Main Score & ATS Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Circular Progress Gauge Card */}
        <div className="lg:col-span-5 bg-white p-8 rounded-3xl border border-purple-100 shadow-xs flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-purple-100/40 rounded-full blur-2xl pointer-events-none" />

          {/* Circular SVG Gauge */}
          <div className="relative w-48 h-48 my-2 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 160 160">
              {/* Background Track */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                className="text-purple-50"
                strokeWidth="12"
                stroke="currentColor"
                fill="transparent"
              />
              {/* Animated Progress Ring */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke={tierInfo.ring}
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
              />
            </svg>

            <div className="absolute flex flex-col items-center">
              <span className="text-5xl font-black text-slate-900 tracking-tight">
                {total}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                OUT OF 100
              </span>
            </div>
          </div>

          {/* Tier Badge */}
          <div className={`mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border ${tierInfo.bg}`}>
            <Award className="w-4 h-4" />
            <span>Tier: {tierInfo.label}</span>
          </div>

          <p className="mt-4 text-xs text-slate-500 max-w-xs leading-relaxed">
            Overall resume score calculated across 7 weighted criteria with fresher fairness compensation.
          </p>

          {/* Color Scale Legend */}
          <div className="mt-6 pt-5 border-t border-purple-50 w-full grid grid-cols-4 gap-1 text-[10px] font-semibold text-slate-600">
            <div className="p-1 rounded bg-rose-50 text-rose-700 border border-rose-100">0-39 Poor</div>
            <div className="p-1 rounded bg-amber-50 text-amber-700 border border-amber-100">40-59 Needs</div>
            <div className="p-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">60-79 Good</div>
            <div className="p-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-100">80-100 Exc</div>
          </div>
        </div>

        {/* ATS Score & AI Executive Summary */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* ATS Compatibility Meter */}
          <div className="bg-white p-6 sm:p-7 rounded-3xl border border-purple-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Percent className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">ATS Compatibility Score</h3>
                  <p className="text-xs text-slate-500">Applicant Tracking System Parsing Index</p>
                </div>
              </div>
              <span className="text-2xl font-black text-purple-700">{atsScore}%</span>
            </div>

            {/* ATS Progress Bar */}
            <div className="w-full bg-purple-50 h-3.5 rounded-full overflow-hidden p-0.5 border border-purple-100">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 transition-all duration-1000"
                style={{ width: `${atsScore}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Standard Format & Header Readability</span>
              <span className="font-semibold text-purple-800">
                {atsScore >= 80 ? 'High ATS Pass Rate' : atsScore >= 60 ? 'Moderate ATS Compatibility' : 'Low ATS Pass Probability'}
              </span>
            </div>
          </div>

          {/* AI Executive Summary Card */}
          <div className="bg-gradient-to-br from-purple-50/80 via-white to-purple-50/30 p-6 sm:p-7 rounded-3xl border border-purple-200/90 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-purple-900 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>AI Evaluation & Summary</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed font-medium">
              "{analysis.aiExecutiveSummary}"
            </p>
            <div className="text-xs text-slate-500 flex items-center gap-2 pt-1">
              <Cpu className="w-3.5 h-3.5 text-purple-600" />
              <span>Generated by Spring Boot Analysis Engine with Gemini AI integration</span>
            </div>
          </div>

          {/* Mandatory Disclaimer */}
          <div className="bg-amber-50/80 border border-amber-200/80 p-4 rounded-2xl flex items-start gap-3 text-amber-900 text-xs leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Important Notice:</span> {analysis.disclaimer}
            </div>
          </div>

        </div>

      </div>

      {/* Category-Wise Breakdown Section */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-purple-100 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-purple-50 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Category-Wise Score Breakdown</h3>
            <p className="text-xs text-slate-500">Granular audit across all 7 weighted dimensions (Total 100 marks)</p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-purple-50 text-purple-800 border border-purple-200">
            Total 100 Marks
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat, i) => {
            const percentage = Math.round((cat.score / cat.max) * 100);
            return (
              <div key={i} className="p-4 rounded-2xl bg-purple-50/30 border border-purple-100 space-y-2 hover:border-purple-200 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">{cat.label}</span>
                  <span className="text-xs font-black text-purple-900">
                    {cat.score} <span className="text-slate-400 font-normal">/ {cat.max} marks</span>
                  </span>
                </div>

                {/* Mini Bar */}
                <div className="w-full bg-purple-100/70 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      percentage >= 80 ? 'bg-emerald-500' :
                      percentage >= 60 ? 'bg-indigo-500' :
                      percentage >= 40 ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{cat.desc}</span>
                  <span className="font-semibold text-slate-700">{percentage}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Strengths, Missing Info & Weak Points Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Strengths */}
        <div className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm border-b border-emerald-50 pb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Resume Strengths ({analysis.strengths.length})</span>
          </div>

          {analysis.strengths.length === 0 ? (
            <p className="text-xs text-slate-500">No strong points registered yet. Enrich your projects and skills.</p>
          ) : (
            <ul className="space-y-2.5">
              {analysis.strengths.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Missing Information */}
        <div className="bg-white p-6 rounded-3xl border border-rose-100 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-sm border-b border-rose-50 pb-3">
            <XCircle className="w-4 h-4 text-rose-600" />
            <span>Missing Information ({analysis.missingInformation.length})</span>
          </div>

          {analysis.missingInformation.length === 0 ? (
            <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold p-3 bg-emerald-50 rounded-xl">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Great! All required contact and academic fields are present.</span>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {analysis.missingInformation.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-rose-800 leading-relaxed bg-rose-50/60 p-2 rounded-xl">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-1.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Weak Points */}
        <div className="bg-white p-6 rounded-3xl border border-amber-100 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-sm border-b border-amber-50 pb-3">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Areas for Improvement ({analysis.weakPoints.length})</span>
          </div>

          {analysis.weakPoints.length === 0 ? (
            <div className="text-xs text-slate-500">No major critical deficiencies detected.</div>
          ) : (
            <ul className="space-y-2.5">
              {analysis.weakPoints.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-amber-900 leading-relaxed bg-amber-50/50 p-2 rounded-xl">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>

      {/* Feature 5: AI Suggestions & Recommended Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Personalized Improvement Suggestions */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-purple-100 shadow-xs space-y-5">
          <div className="flex items-center gap-2 text-purple-900 font-bold text-base border-b border-purple-50 pb-3">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <span>Actionable Improvement Suggestions</span>
          </div>

          <div className="space-y-3">
            {analysis.personalizedSuggestions.map((sug, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-purple-50/40 border border-purple-100 text-xs sm:text-sm text-slate-700 leading-relaxed flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{sug}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Skills to Learn */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-purple-100 shadow-xs space-y-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-indigo-900 font-bold text-base border-b border-purple-50 pb-3">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              <span>Recommended Skills to Learn</span>
            </div>
            <p className="text-xs text-slate-500 mt-2 mb-4">
              Trending technologies in enterprise engineering that complement your current stack:
            </p>

            <div className="flex flex-wrap gap-2">
              {analysis.recommendedSkillsToLearn.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-50 to-indigo-50 text-purple-900 border border-purple-200"
                >
                  + {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-purple-50 space-y-2">
            <button
              onClick={onPreviewResume}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Generate Formatted Fresher Resume</span>
            </button>
            <button
              onClick={onViewJavaCode}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-purple-900 font-semibold text-xs transition-colors"
            >
              <span>Inspect Java Spring Boot Code</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
