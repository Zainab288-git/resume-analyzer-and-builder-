import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Lightbulb,
  Download,
  Printer,
  ShieldAlert,
  Eye,
  ChevronDown,
  ChevronUp,
  Sparkles,
  FileText,
  Calculator,
  Info,
  BarChart3,
  Edit3,
} from 'lucide-react';
import { AtsAnalysisResult } from '../types/resume';

interface AtsResultsDashboardProps {
  result: AtsAnalysisResult;
  onOpenResumeGenerator?: () => void;
  onEditManualResume?: () => void;
}

export const AtsResultsDashboard: React.FC<AtsResultsDashboardProps> = ({
  result,
  onOpenResumeGenerator,
  onEditManualResume,
}) => {
  const [showExtracted, setShowExtracted] = useState(false);

  const handleDownloadReport = () => {
    const lines: string[] = [
      '============================================================',
      'RESUMEPRO AI — UNIFIED ATS RESUME ANALYSIS REPORT',
      '============================================================',
      `Source: ${result.sourceMode === 'manual' ? 'Manual Resume Builder' : `Uploaded Resume (${result.fileName})`}`,
      `Word Count: ${result.wordCount} words`,
      `Evaluation Mode: ${result.mode === 'ats-jd' ? 'Job-Specific ATS Match (6-Category Weighted Rubric)' : 'General Resume Quality Score (No JD Provided)'}`,
      `Overall Score: ${result.overallScore} / 100 (${result.interpretation})`,
      '',
      '--- SUB-METRICS (%) ---',
      `- Skills Match: ${result.subMetrics.skillsMatchPct}%`,
      ...(result.mode === 'ats-jd'
        ? [
            `- Keyword Match: ${result.subMetrics.keywordMatchPct}%`,
            `- Job Role Compatibility: ${result.subMetrics.jobRoleCompatibilityPct}%`,
          ]
        : []),
      `- Formatting & Readability: ${result.subMetrics.formattingPct}%`,
      `- Education Relevance: ${result.subMetrics.educationRelevancePct}%`,
      `- Project & Experience Relevance: ${result.subMetrics.experienceProjectRelevancePct}%`,
      `- Contact & Completeness: ${result.subMetrics.contactCompletenessPct}%`,
      '',
      '--- SCORE BREAKDOWN & CALCULATION EXPLANATIONS ---',
      ...result.criteria.flatMap(c => {
        const block = [
          `* ${c.label} (${c.weightPercent}% weight): ${c.score} / ${c.maxScore} marks`,
          `  Details: ${c.details}`,
          `  Calculation: ${c.calculationExplanation}`,
        ];
        if (c.lowScoreReason) block.push(`  Why Low: ${c.lowScoreReason}`);
        if (c.howToImprove) block.push(`  How to Improve: ${c.howToImprove}`);
        return block;
      }),
      '',
    ];

    if (result.mode === 'ats-jd') {
      lines.push(
        `--- MATCHED KEYWORDS (${result.matchedKeywords.length}) ---`,
        result.matchedKeywords.length ? result.matchedKeywords.join(', ') : 'None matched',
        '',
        `--- MISSING IMPORTANT KEYWORDS (${result.missingKeywords.length}) ---`,
        result.missingKeywords.length ? result.missingKeywords.join(', ') : 'None missing',
        '',
        `--- RELEVANT SKILLS FOUND (${result.relevantSkillsFound.length}) ---`,
        result.relevantSkillsFound.length ? result.relevantSkillsFound.join(', ') : 'None found',
        '',
        `--- MISSING REQUIRED SKILLS (${result.missingSkillsRequired.length}) ---`,
        result.missingSkillsRequired.length ? result.missingSkillsRequired.join(', ') : 'None missing',
        ''
      );
    } else {
      lines.push(
        `--- DETECTED TECHNICAL & DOMAIN SKILLS (${result.relevantSkillsFound.length}) ---`,
        result.relevantSkillsFound.length ? result.relevantSkillsFound.join(', ') : 'None detected',
        ''
      );
    }

    lines.push(
      '--- STRENGTHS ---',
      ...(result.strengths.length ? result.strengths.map(s => `+ ${s}`) : ['None recorded']),
      '',
      '--- WEAKNESSES & GAPS ---',
      ...(result.weaknesses.length ? result.weaknesses.map(w => `- ${w}`) : ['No critical gaps']),
      '',
      '--- FORMATTING & READABILITY DIAGNOSTICS ---',
      ...(result.formattingIssues.length ? result.formattingIssues.map(i => `- ${i}`) : ['No major formatting issues detected.']),
      '',
      '--- ACTIONABLE IMPROVEMENT SUGGESTIONS ---',
      ...result.suggestions.map((s, i) => `${i + 1}. ${s}`),
      '',
      '--- DISCLAIMER ---',
      result.disclaimer,
      '============================================================'
    );

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ResumePro-ATS-Report-${result.overallScore}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getTierStyles = (tier: AtsAnalysisResult['colorTier']) => {
    if (tier === 'green') {
      return {
        stroke: '#10B981',
        badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        text: 'text-emerald-700',
      };
    }
    if (tier === 'yellow') {
      return {
        stroke: '#F59E0B',
        badge: 'bg-amber-50 text-amber-800 border-amber-200',
        text: 'text-amber-700',
      };
    }
    return {
      stroke: '#EF4444',
      badge: 'bg-rose-50 text-rose-800 border-rose-200',
      text: 'text-rose-700',
    };
  };

  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (result.overallScore / 100) * circumference;
  const tierStyles = getTierStyles(result.colorTier);

  const metricBars = [
    {
      label: result.mode === 'ats-jd' ? 'Overall ATS Score' : 'Overall Resume Quality',
      value: result.overallScore,
      color: 'bg-indigo-600',
    },
    {
      label: result.mode === 'ats-jd' ? 'Required Skills Match' : 'Skills Presentation',
      value: result.subMetrics.skillsMatchPct,
      color: 'bg-emerald-500',
    },
    ...(result.mode === 'ats-jd'
      ? [
          {
            label: 'Relevant Keywords Match',
            value: result.subMetrics.keywordMatchPct,
            color: 'bg-violet-500',
          },
          {
            label: 'Job Role Compatibility',
            value: result.subMetrics.jobRoleCompatibilityPct,
            color: 'bg-sky-500',
          },
        ]
      : []),
    {
      label: 'Structure & Formatting',
      value: result.subMetrics.formattingPct,
      color: 'bg-indigo-500',
    },
    {
      label: 'Education Relevance',
      value: result.subMetrics.educationRelevancePct,
      color: 'bg-teal-500',
    },
    {
      label: 'Projects & Experience',
      value: result.subMetrics.experienceProjectRelevancePct,
      color: 'bg-amber-500',
    },
    {
      label: 'Contact & Completeness',
      value: result.subMetrics.contactCompletenessPct,
      color: 'bg-slate-700',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Action Header */}
      <div className="bg-white rounded-3xl border border-indigo-100 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-indigo-700">
              {result.mode === 'ats-jd'
                ? 'Job-Specific ATS Compatibility Report'
                : 'General Resume Quality Report (No Job Description)'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{result.sourceMode === 'manual' ? 'Manual Builder Profile' : result.fileName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{result.wordCount} words analyzed</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Detailed ATS Evaluation &amp; Breakdown
          </h2>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          {onEditManualResume && (
            <button
              type="button"
              onClick={onEditManualResume}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
              Edit Resume Details
            </button>
          )}
          {onOpenResumeGenerator && (
            <button
              type="button"
              onClick={onOpenResumeGenerator}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Generate ATS Resume (PDF / DOCX)
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Report (.txt)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      {/* General Quality Mode Explanation */}
      {result.mode === 'general-quality' && (
        <div className="bg-indigo-50/80 border border-indigo-200 p-4 rounded-2xl flex items-start gap-3 text-xs sm:text-sm text-indigo-950">
          <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <div>
            <strong>General Resume Quality Score:</strong> Because no target job description was provided, this evaluates completeness, skills presentation, projects, education, readability, and contact clarity out of 100. Paste a job description above to measure job-specific ATS keyword and skills match.
          </div>
        </div>
      )}

      {/* Main Circular Score Gauge + Visual Sub-Metrics Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Circular Score Ring */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-indigo-100 p-7 flex flex-col items-center justify-center text-center shadow-2xs space-y-4">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r={radius} stroke="#EEF2FF" strokeWidth="12" fill="transparent" />
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke={tierStyles.stroke}
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                style={{ transition: 'stroke-dashoffset 800ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono text-5xl font-extrabold text-slate-900 tabular-nums">
                {result.overallScore}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Out of 100
              </span>
            </div>
          </div>

          <div className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border ${tierStyles.badge}`}>
            <span>{result.interpretation}</span>
          </div>

          <div className="w-full pt-4 border-t border-slate-100 text-[11px] text-slate-600 space-y-1 text-left">
            <div className="flex justify-between"><span>90–100: Excellent Match</span><span className="text-emerald-700 font-semibold">Green</span></div>
            <div className="flex justify-between"><span>80–89: Very Good</span><span className="text-emerald-700 font-semibold">Green</span></div>
            <div className="flex justify-between"><span>70–79: Good</span><span className="text-amber-700 font-semibold">Amber</span></div>
            <div className="flex justify-between"><span>60–69: Needs Improvement</span><span className="text-amber-700 font-semibold">Amber</span></div>
            <div className="flex justify-between"><span>Below 60: Major Improvements</span><span className="text-rose-700 font-semibold">Red</span></div>
          </div>
        </div>

        {/* Visual Percentage Bars & Summaries */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-3xl border border-indigo-100 p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                <span>Core Compatibility &amp; Quality Dimensions (%)</span>
              </div>
              <span className="text-xs text-slate-500">Unified Scoring Engine</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {metricBars.map((bar, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{bar.label}</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">{bar.value}%</span>
                  </div>
                  <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-slate-200/70">
                    <div
                      className={`h-full rounded-full ${bar.color} transition-all duration-700`}
                      style={{ width: `${bar.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Education / Experience / Compatibility Insights */}
            <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100/80">
                <div className="font-bold text-indigo-950 mb-1">Education Match</div>
                <p className="text-slate-600 leading-relaxed">{result.educationMatchSummary}</p>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100/80">
                <div className="font-bold text-indigo-950 mb-1">Experience &amp; Projects</div>
                <p className="text-slate-600 leading-relaxed">{result.experienceMatchSummary}</p>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100/80">
                <div className="font-bold text-indigo-950 mb-1">Job Role Compatibility</div>
                <p className="text-slate-600 leading-relaxed">{result.jobRoleCompatibilitySummary}</p>
              </div>
            </div>
          </div>

          {result.aiSummary && (
            <div className="bg-white rounded-3xl border border-indigo-100 p-5 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>AI Coaching Summary (PII-Redacted)</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{result.aiSummary}</p>
            </div>
          )}

          {/* Mandatory Heuristic vs Proprietary ATS Notice */}
          <div className="bg-amber-50/90 border border-amber-200 p-4 rounded-2xl flex items-start gap-3 text-xs text-amber-950 leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Heuristic ATS Estimate Notice:</strong> {result.disclaimer}
            </div>
          </div>
        </div>
      </div>

      {/* Contact & Section Completeness Audit */}
      <div className="bg-white rounded-3xl border border-indigo-100 p-6 space-y-4 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900">Detected Contact &amp; Section Audit</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-slate-500">Email</div>
            <div className={`font-semibold mt-0.5 truncate ${result.detectedContact.email ? 'text-emerald-700' : 'text-rose-600'}`}>
              {result.detectedContact.email || 'Not detected'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-slate-500">Phone</div>
            <div className={`font-semibold mt-0.5 truncate ${result.detectedContact.phone ? 'text-emerald-700' : 'text-rose-600'}`}>
              {result.detectedContact.phone || 'Not detected'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-slate-500">LinkedIn</div>
            <div className={`font-semibold mt-0.5 ${result.detectedContact.linkedin ? 'text-emerald-700' : 'text-amber-700'}`}>
              {result.detectedContact.linkedin ? 'Verified' : 'Missing'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-slate-500">GitHub</div>
            <div className={`font-semibold mt-0.5 ${result.detectedContact.github ? 'text-emerald-700' : 'text-slate-500'}`}>
              {result.detectedContact.github ? 'Verified' : 'Not detected'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-slate-500">Portfolio</div>
            <div className={`font-semibold mt-0.5 ${result.detectedContact.portfolio ? 'text-emerald-700' : 'text-slate-500'}`}>
              {result.detectedContact.portfolio ? 'Detected' : 'Optional'}
            </div>
          </div>
        </div>
        <div className="text-xs text-slate-600">
          <span className="font-semibold text-slate-800">Detected Standard Sections: </span>
          {result.detectedSections.length > 0 ? result.detectedSections.join(' · ') : 'No standard headings detected'}
        </div>
      </div>

      {/* TRANSPARENT SCORE BREAKDOWN + HOW CALCULATED + LOW SCORE REASONS */}
      <div className="bg-white rounded-3xl border border-indigo-100 p-6 sm:p-8 space-y-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Weighted Score Breakdown &amp; Calculation Transparency (100 Marks)
            </h3>
            <p className="text-xs text-slate-500">
              Shows exactly how every score was computed, plus why any low score occurred and how to fix it
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-indigo-700 tabular-nums">
            Total: {result.overallScore} / 100
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {result.criteria.map(crit => {
            const pct = Math.round((crit.score / crit.maxScore) * 100);
            const barColor =
              pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-500' : 'bg-rose-500';
            return (
              <div key={crit.key} className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-slate-900">{crit.label}</span>
                    <span className="ml-2 text-[11px] font-semibold text-slate-500">({crit.weightPercent}% weight)</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {crit.score} / {crit.maxScore} ({pct}%)
                  </span>
                </div>

                <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-slate-200/70">
                  <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{crit.details}</p>

                {/* Exact Calculation Math */}
                <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 text-[11px] text-slate-600 flex items-start gap-2">
                  <Calculator className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">How calculated: </span>
                    <span className="font-mono text-[11px]">{crit.calculationExplanation}</span>
                  </div>
                </div>

                {/* Explicit Low-Score Diagnostic */}
                {crit.lowScoreReason && (
                  <div className="p-3 rounded-xl bg-rose-50/80 border border-rose-200/80 text-[11px] text-rose-950 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-rose-800">
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      <span>Why this score is low:</span>
                    </div>
                    <p>{crit.lowScoreReason}</p>
                    {crit.howToImprove && (
                      <p className="text-rose-900 pt-1">
                        <strong>How to improve:</strong> {crit.howToImprove}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* STRENGTHS & WEAKNESSES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-3 shadow-2xs">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-900 border-b border-emerald-50 pb-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Key Strengths ({result.strengths.length})</span>
          </div>
          {result.strengths.length === 0 ? (
            <p className="text-xs text-slate-500">Complete additional sections and quantify bullets to build strengths.</p>
          ) : (
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {result.strengths.map((s, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold">·</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-rose-100 p-6 space-y-3 shadow-2xs">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-900 border-b border-rose-50 pb-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>Weaknesses &amp; Identified Gaps ({result.weaknesses.length})</span>
          </div>
          {result.weaknesses.length === 0 ? (
            <p className="text-xs text-emerald-700 font-semibold">No critical resume weaknesses detected.</p>
          ) : (
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {result.weaknesses.map((w, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold">·</span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* SKILLS & KEYWORDS MATCHING */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 space-y-5 shadow-2xs">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-900 mb-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                {result.mode === 'ats-jd'
                  ? `Relevant Skills Found (${result.relevantSkillsFound.length})`
                  : `Detected Skills (${result.relevantSkillsFound.length})`}
              </span>
            </div>
            {result.relevantSkillsFound.length === 0 ? (
              <p className="text-xs text-slate-500">No dictionary skills matched.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {result.relevantSkillsFound.map(sk => (
                  <span key={sk} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {sk}
                  </span>
                ))}
              </div>
            )}
          </div>

          {result.mode === 'ats-jd' && (
            <div className="pt-4 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-800 mb-2">
                Matched JD Keywords ({result.matchedKeywords.length})
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {result.matchedKeywords.length ? result.matchedKeywords.join(' · ') : 'None matched'}
              </p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-rose-100 p-6 space-y-5 shadow-2xs">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-rose-900 mb-3">
              <XCircle className="w-4 h-4 text-rose-600" />
              <span>
                {result.mode === 'ats-jd'
                  ? `Missing Required Skills (${result.missingSkillsRequired.length})`
                  : 'Target Job Skill Gap'}
              </span>
            </div>
            {result.mode === 'general-quality' ? (
              <p className="text-xs text-slate-500">
                Paste a target job description above to reveal required job skills missing from your resume.
              </p>
            ) : result.missingSkillsRequired.length === 0 ? (
              <p className="text-xs text-emerald-700 font-semibold">
                All technical skills detected in the job description were found in your resume!
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {result.missingSkillsRequired.map(sk => (
                  <span key={sk} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200">
                    {sk}
                  </span>
                ))}
              </div>
            )}
          </div>

          {result.mode === 'ats-jd' && (
            <div className="pt-4 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-800 mb-2">
                Missing Important Keywords ({result.missingKeywords.length})
              </div>
              <p className="text-xs text-rose-800 leading-relaxed">
                {result.missingKeywords.length ? result.missingKeywords.join(' · ') : 'Strong keyword coverage across the job posting.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* FORMATTING DIAGNOSTICS & SUGGESTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-amber-100 p-6 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-900 border-b border-amber-50 pb-3">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Formatting &amp; Readability Diagnostics ({result.formattingIssues.length})</span>
          </div>
          {result.formattingIssues.length === 0 ? (
            <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Clean formatting, readable structure, and strong section clarity.</span>
            </div>
          ) : (
            <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
              {result.formattingIssues.map((issue, idx) => (
                <li key={idx} className="p-3 rounded-xl bg-amber-50/70 border border-amber-100">
                  {issue}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-indigo-100 p-6 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 text-sm font-bold text-indigo-950 border-b border-slate-100 pb-3">
            <Lightbulb className="w-4 h-4 text-indigo-600" />
            <span>Actionable Suggestions to Improve Your Resume</span>
          </div>
          <ol className="space-y-3">
            {result.suggestions.map((sug, idx) => (
              <li key={idx} className="flex items-start gap-3 p-3.5 rounded-2xl bg-indigo-50/40 border border-indigo-100/80 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{sug}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* EXTRACTED / SERIALIZED ATS TEXT TRANSPARENCY INSPECTOR */}
      <div className="no-print bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowExtracted(prev => !prev)}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Eye className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-bold text-slate-900">
              Inspect Evaluated ATS Resume Text ({result.wordCount} words)
            </span>
          </div>
          {showExtracted ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {showExtracted && (
          <div className="px-6 pb-6 border-t border-slate-100 pt-4">
            <pre className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 whitespace-pre-wrap max-h-80 overflow-y-auto leading-relaxed">
              {result.extractedText}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
