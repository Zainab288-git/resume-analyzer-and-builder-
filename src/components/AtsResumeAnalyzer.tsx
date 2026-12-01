import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Trash2,
  Search,
  FileCheck2,
  AlertCircle,
  Wrench,
} from 'lucide-react';
import { AtsAnalysisResult } from '../types/resume';
import { AtsResultsDashboard } from './AtsResultsDashboard';

interface AtsResumeAnalyzerProps {
  jobDescription?: string;
  onJobDescriptionChange?: (jd: string) => void;
  onAnalysisComplete?: (result: AtsAnalysisResult) => void;
  onSwitchToManual?: () => void;
}

export const SAMPLE_TARGET_JD = `Software Development Engineer (Backend / Full-Stack)
Requirements:
- Bachelor's degree in Computer Science, Information Technology, or related engineering field.
- Strong proficiency in Java, Spring Boot, REST APIs, and SQL (PostgreSQL or MySQL).
- Experience with frontend frameworks such as React, TypeScript, HTML5, and CSS3.
- Familiarity with Docker, Git, GitHub, Maven, and CI/CD pipelines.
- Understanding of Data Structures, Algorithms, Microservices, and unit testing (JUnit, Mockito).
- Ability to write clean, maintainable code and collaborate in Agile teams.`;

export const AtsResumeAnalyzer: React.FC<AtsResumeAnalyzerProps> = ({
  jobDescription: controlledJd,
  onJobDescriptionChange,
  onAnalysisComplete,
  onSwitchToManual,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');
  const [pastedText, setPastedText] = useState('');
  const [localJd, setLocalJd] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AtsAnalysisResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const jobDescription = controlledJd !== undefined ? controlledJd : localJd;
  const setJobDescription = (val: string) => {
    if (onJobDescriptionChange) onJobDescriptionChange(val);
    else setLocalJd(val);
  };

  const handleFileSelect = (file: File | null) => {
    setErrorMsg(null);
    if (!file) return;

    const nameLower = file.name.toLowerCase();
    if (!nameLower.endsWith('.pdf') && !nameLower.endsWith('.docx')) {
      setErrorMsg('Unsupported file type. Please upload a PDF (.pdf) or Microsoft Word (.docx) resume.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File exceeds 5 MB size limit. Please upload a smaller resume file.');
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] || null;
    handleFileSelect(file);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (inputMode === 'file' && !selectedFile) {
      setErrorMsg('Please upload a PDF or DOCX resume file first.');
      return;
    }
    if (inputMode === 'text' && pastedText.trim().length < 30) {
      setErrorMsg('Please paste at least 30 characters of resume content.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      if (inputMode === 'file' && selectedFile) {
        formData.append('resumeFile', selectedFile);
      } else {
        formData.append('resumeText', pastedText.trim());
      }
      formData.append('jobDescription', jobDescription.trim());

      const response = await fetch('/api/ats/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        setErrorMsg(data.message || 'Failed to analyze resume. Please check your file and try again.');
        return;
      }

      setResult(data);
      if (onAnalysisComplete) onAnalysisComplete(data);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Network error while analyzing resume.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Option A Sub-header */}
      <div className="no-print bg-white rounded-3xl border border-indigo-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Option A · Upload Existing Resume (PDF or DOCX)
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Document Text Extraction &amp; ATS Audit
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Evaluates formatting, missing information, and 6-category weighted ATS compatibility strictly from extracted resume content.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => { setInputMode('file'); setErrorMsg(null); }}
              className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                inputMode === 'file' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Upload PDF / DOCX
            </button>
            <button
              type="button"
              onClick={() => { setInputMode('text'); setErrorMsg(null); }}
              className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                inputMode === 'text' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Paste Text
            </button>
          </div>
          {onSwitchToManual && (
            <button
              type="button"
              onClick={onSwitchToManual}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-xs font-semibold text-indigo-700 cursor-pointer whitespace-nowrap"
            >
              <Wrench className="w-3.5 h-3.5" />
              No resume? Build manually
            </button>
          )}
        </div>
      </div>

      {/* Upload & Target Job Description Form */}
      <form onSubmit={handleAnalyze} className="no-print grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: File Upload / Text Paste */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-indigo-100 p-6 space-y-4 shadow-2xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                1. {inputMode === 'file' ? 'Upload Resume (PDF or DOCX)' : 'Paste Resume Content'}
              </h3>
              <span className="text-xs text-slate-500">Max 5 MB</span>
            </div>

            {inputMode === 'file' ? (
              <div
                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-indigo-500 bg-indigo-50/70'
                    : selectedFile
                    ? 'border-emerald-300 bg-emerald-50/30'
                    : 'border-indigo-200 hover:border-indigo-400 bg-slate-50/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="hidden"
                  onChange={e => handleFileSelect(e.target.files?.[0] || null)}
                />

                {selectedFile ? (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                      <FileCheck2 className="w-6 h-6" />
                    </div>
                    <div className="text-sm font-bold text-slate-900 break-all">
                      {selectedFile.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {(selectedFile.size / 1024).toFixed(1)} KB · Ready for text extraction
                    </div>
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        setSelectedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800 pt-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Drag &amp; drop your resume here, or click to browse
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Supports text-selectable PDF (.pdf) and Microsoft Word (.docx)
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <textarea
                rows={10}
                value={pastedText}
                onChange={e => setPastedText(e.target.value)}
                placeholder="Paste the plain text of your resume here (Summary, Education, Skills, Projects, Experience, Certifications)..."
                className="w-full px-4 py-3 rounded-2xl border border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none resize-y"
              />
            )}
          </div>

          <div className="text-xs text-slate-500 pt-2 border-t border-slate-100">
            Privacy Guarantee: Resumes are parsed strictly in memory and never stored permanently. Personal PII is redacted before AI coaching.
          </div>
        </div>

        {/* Right: Job Description Input */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-indigo-100 p-6 space-y-4 shadow-2xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="upload-jd-input" className="text-base font-bold text-slate-900">
                2. Paste Your Target Job Description
              </label>
              <button
                type="button"
                onClick={() => setJobDescription(SAMPLE_TARGET_JD)}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
              >
                Insert Sample JD
              </button>
            </div>

            <textarea
              id="upload-jd-input"
              rows={9}
              value={jobDescription}
              onChange={e => setJobDescription(e.target.value)}
              placeholder="Paste the target job description here (required skills, qualifications, responsibilities). If left blank, ResumePro AI calculates a General Resume Quality Score."
              className="w-full px-4 py-3 rounded-2xl border border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none resize-y"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            <span className="text-xs text-slate-500">
              {jobDescription.trim().length >= 20
                ? 'Job-Specific ATS Mode (30/20/15/15/10/10)'
                : 'General Resume Quality Mode (No JD)'}
            </span>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-600/20 transition-all disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Extracting &amp; Analyzing...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Analyze Uploaded Resume</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Error Banner */}
      {errorMsg && (
        <div className="no-print bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-start gap-3 text-sm text-rose-900">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Analysis Error</p>
            <p className="text-xs text-rose-800 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Unified Detailed ATS Dashboard */}
      {result && <AtsResultsDashboard result={result} />}
    </div>
  );
};
