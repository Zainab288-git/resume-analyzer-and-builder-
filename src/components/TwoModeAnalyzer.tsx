import React, { useState, useEffect } from 'react';
import {
  UploadCloud,
  Wrench,
  CheckCircle2,
  BarChart3,
  FileText,
  Edit3,
  AlertCircle,
} from 'lucide-react';
import { AtsAnalysisResult, ResumeData } from '../types/resume';
import { AtsResumeAnalyzer } from './AtsResumeAnalyzer';
import { ResumeForm } from './ResumeForm';
import { AtsResultsDashboard } from './AtsResultsDashboard';
import { ResumePreview } from './ResumePreview';
import { analyzeManualResume } from '../services/atsScoringEngine';

interface TwoModeAnalyzerProps {
  initialMode?: 'upload' | 'manual';
  formData: ResumeData;
  setFormData: React.Dispatch<React.SetStateAction<ResumeData>>;
  onLoadSample: () => void;
  onClearData: () => void;
  onNotify?: (msg: string) => void;
}

export const TwoModeAnalyzer: React.FC<TwoModeAnalyzerProps> = ({
  initialMode = 'upload',
  formData,
  setFormData,
  onLoadSample,
  onClearData,
  onNotify,
}) => {
  const [selectedMode, setSelectedMode] = useState<'upload' | 'manual'>(initialMode);
  const [manualSubTab, setManualSubTab] = useState<'builder' | 'report' | 'generator'>('builder');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [manualResult, setManualResult] = useState<AtsAnalysisResult | null>(null);
  const [isAnalyzingManual, setIsAnalyzingManual] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedMode(initialMode);
  }, [initialMode]);

  const handleAnalyzeManualSubmit = async (dataToScore: ResumeData) => {
    setManualError(null);
    setIsAnalyzingManual(true);
    try {
      const response = await fetch('/api/ats/analyze-manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData: dataToScore,
          jobDescription: jobDescription.trim(),
        }),
      });

      if (response.ok) {
        const resData: AtsAnalysisResult = await response.json();
        setManualResult(resData);
        setManualSubTab('report');
        onNotify?.(`Manual Resume Evaluated: ${resData.overallScore}/100 (${resData.interpretation})`);
      } else {
        const fallback = analyzeManualResume(dataToScore, jobDescription.trim());
        setManualResult(fallback);
        setManualSubTab('report');
        onNotify?.(`Evaluated locally: ${fallback.overallScore}/100`);
      }
    } catch {
      const fallback = analyzeManualResume(dataToScore, jobDescription.trim());
      setManualResult(fallback);
      setManualSubTab('report');
      onNotify?.(`Evaluated locally: ${fallback.overallScore}/100`);
    } finally {
      setIsAnalyzingManual(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-2 sm:px-4 py-4 pb-20 space-y-8">
      {/* TWO-MODE SELECTOR HEADER */}
      <div className="no-print space-y-4">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Two-Mode Resume Analysis System
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Choose How You Want to Analyze Your Resume
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Both modes share the same unified 100-mark ATS &amp; General Resume Quality scoring engine.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Option A Card */}
          <button
            type="button"
            onClick={() => setSelectedMode('upload')}
            className={`text-left p-5 sm:p-6 rounded-3xl border transition-all cursor-pointer flex items-start gap-4 ${
              selectedMode === 'upload'
                ? 'bg-white border-indigo-500 ring-2 ring-indigo-500/20 shadow-md'
                : 'bg-white/80 border-slate-200 hover:border-indigo-300'
            }`}
          >
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                selectedMode === 'upload'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-indigo-50 text-indigo-600'
              }`}
            >
              <UploadCloud className="w-6 h-6" />
            </div>
            <div className="space-y-1 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Option A
                </span>
                {selectedMode === 'upload' && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Active
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Upload Your Resume
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Upload PDF or DOCX files to extract real text, evaluate formatting &amp; ATS compatibility, detect missing info, and compare with a Target Job Description.
              </p>
            </div>
          </button>

          {/* Option B Card */}
          <button
            type="button"
            onClick={() => setSelectedMode('manual')}
            className={`text-left p-5 sm:p-6 rounded-3xl border transition-all cursor-pointer flex items-start gap-4 ${
              selectedMode === 'manual'
                ? 'bg-white border-indigo-500 ring-2 ring-indigo-500/20 shadow-md'
                : 'bg-white/80 border-slate-200 hover:border-indigo-300'
            }`}
          >
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                selectedMode === 'manual'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-indigo-50 text-indigo-600'
              }`}
            >
              <Wrench className="w-6 h-6" />
            </div>
            <div className="space-y-1 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Option B
                </span>
                {selectedMode === 'manual' && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Active
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Build Your Resume With Details
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Don’t have a resume file yet? Complete the 8-step builder to get an ATS Compatibility Report and auto-generate a clean single-column PDF &amp; DOCX resume.
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* OPTION A: UPLOAD YOUR RESUME */}
      {selectedMode === 'upload' && (
        <AtsResumeAnalyzer
          jobDescription={jobDescription}
          onJobDescriptionChange={setJobDescription}
          onAnalysisComplete={res => {
            onNotify?.(`ATS Analysis Complete: ${res.overallScore}/100 (${res.interpretation})`);
          }}
          onSwitchToManual={() => {
            setSelectedMode('manual');
            setManualSubTab('builder');
          }}
        />
      )}

      {/* OPTION B: BUILD YOUR RESUME WITH DETAILS */}
      {selectedMode === 'manual' && (
        <div className="space-y-6">
          {/* Option B Internal Workspace Switcher */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white px-5 py-3 rounded-2xl border border-indigo-100 shadow-2xs">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setManualSubTab('builder')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
                  manualSubTab === 'builder'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                1. Multi-Step Builder
              </button>
              <button
                type="button"
                onClick={() => setManualSubTab('report')}
                disabled={!manualResult}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-45 ${
                  manualSubTab === 'report'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                2. ATS Score Report {manualResult ? `(${manualResult.overallScore}/100)` : ''}
              </button>
              <button
                type="button"
                onClick={() => setManualSubTab('generator')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
                  manualSubTab === 'generator'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                3. ATS Resume (PDF &amp; DOCX)
              </button>
            </div>

            <span className="text-xs text-slate-500">
              {jobDescription.trim().length >= 20
                ? 'Target JD attached · Job-Specific ATS Mode'
                : 'No JD entered · General Quality Mode'}
            </span>
          </div>

          {manualError && (
            <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-start gap-3 text-xs text-rose-900">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{manualError}</span>
            </div>
          )}

          {manualSubTab === 'builder' && (
            <ResumeForm
              formData={formData}
              setFormData={setFormData}
              onSubmit={handleAnalyzeManualSubmit}
              isLoading={isAnalyzingManual}
              onLoadSample={onLoadSample}
              onClear={() => {
                onClearData();
                setManualResult(null);
              }}
              jobDescription={jobDescription}
              onJobDescriptionChange={setJobDescription}
              submitLabel="Run Unified ATS Analysis & Build Resume"
            />
          )}

          {manualSubTab === 'report' && manualResult && (
            <AtsResultsDashboard
              result={manualResult}
              onEditManualResume={() => setManualSubTab('builder')}
              onOpenResumeGenerator={() => setManualSubTab('generator')}
            />
          )}

          {manualSubTab === 'generator' && (
            <ResumePreview
              data={formData}
              onEdit={() => setManualSubTab('builder')}
              onUpdateData={setFormData}
            />
          )}
        </div>
      )}
    </div>
  );
};
