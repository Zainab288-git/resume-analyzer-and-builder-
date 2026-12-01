import React, { useState } from 'react';
import {
  Printer,
  Edit3,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Globe,
  ExternalLink,
  FileDown,
} from 'lucide-react';
import { Education, ResumeData } from '../types/resume';
import { downloadResumeDocx } from '../services/docxExporter';

interface ResumePreviewProps {
  data: ResumeData;
  onEdit: () => void;
  onUpdateData?: React.Dispatch<React.SetStateAction<ResumeData>>;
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

export const ResumePreview: React.FC<ResumePreviewProps> = ({ data, onEdit, onUpdateData }) => {
  const [template, setTemplate] = useState<'classic' | 'indigo' | 'minimal'>('classic');
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [quickEditOpen, setQuickEditOpen] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadDocx = async () => {
    setIsExportingDocx(true);
    try {
      await downloadResumeDocx(data, template);
    } finally {
      setIsExportingDocx(false);
    }
  };

  const { personalInfo, skills, projects, experiences, certifications, achievementsAndActivities } = data;
  const educations = getNormalizedEducations(data);

  const locationStr = [personalInfo.city?.trim(), personalInfo.state?.trim()].filter(Boolean).join(', ');

  const headingStyles =
    template === 'indigo'
      ? 'text-xs font-extrabold uppercase tracking-wider text-indigo-800 border-b border-indigo-200 pb-1'
      : template === 'minimal'
      ? 'text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1'
      : 'text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b-2 border-slate-800 pb-1';

  const linkStyles =
    template === 'indigo' ? 'text-indigo-700 hover:underline' : 'text-slate-700 hover:underline';

  const skillRows: Array<{ label: string; items: string[] }> = [
    { label: 'Programming Languages', items: skills.programmingLanguages || [] },
    {
      label: 'Frameworks & Core Concepts',
      items: Array.from(new Set([...(skills.frameworks || []), ...(skills.technicalSkills || [])])),
    },
    { label: 'Databases', items: skills.databases || [] },
    { label: 'Cloud Platforms', items: skills.cloudPlatforms || [] },
    { label: 'Tools & Technologies', items: skills.toolsAndTechnologies || [] },
    {
      label: 'Other & Soft Skills',
      items: Array.from(new Set([...(skills.otherSkills || []), ...(skills.softSkills || [])])),
    },
  ].filter(r => r.items.length > 0);

  const activityGroups = achievementsAndActivities
    ? [
        { label: 'Technical Workshops', items: achievementsAndActivities.workshops || [] },
        { label: 'Hackathons', items: achievementsAndActivities.hackathons || [] },
        { label: 'Competitions', items: achievementsAndActivities.competitions || [] },
        { label: 'Leadership Activities', items: achievementsAndActivities.leadership || [] },
        { label: 'Volunteering', items: achievementsAndActivities.volunteering || [] },
        { label: 'Other Achievements', items: achievementsAndActivities.other || [] },
      ].filter(g => g.items.length > 0)
    : [];

  return (
    <div className="max-w-4xl mx-auto px-2 sm:px-4 py-4 pb-20 space-y-6">
      {/* Action Bar (Hidden when printing PDF) */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-indigo-100 shadow-xs">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Automatic ATS Resume Generator
          </p>
          <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
            Single-Column ATS-Friendly Resume
          </h2>
          <p className="text-slate-500 text-xs mt-0.5">
            Clean single-column headings, readable typography, zero decorative tables — generated strictly from your inputs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 3 Clean Single-Column Template Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setTemplate('classic')}
              className={`px-2.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                template === 'classic' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Executive Classic
            </button>
            <button
              type="button"
              onClick={() => setTemplate('indigo')}
              className={`px-2.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                template === 'indigo' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Modern Indigo
            </button>
            <button
              type="button"
              onClick={() => setTemplate('minimal')}
              className={`px-2.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                template === 'minimal' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Minimal Tech
            </button>
          </div>

          {onUpdateData && (
            <button
              type="button"
              onClick={() => setQuickEditOpen(prev => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs cursor-pointer"
            >
              Quick Edit Summary
            </button>
          )}

          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 font-semibold text-xs cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Full Details
          </button>

          <button
            type="button"
            onClick={handleDownloadDocx}
            disabled={isExportingDocx}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs cursor-pointer disabled:opacity-60"
          >
            <FileDown className="w-3.5 h-3.5" />
            {isExportingDocx ? 'Generating DOCX...' : 'Download DOCX'}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Inline Quick-Edit Drawer for Target Role & Professional Summary */}
      {quickEditOpen && onUpdateData && (
        <div className="no-print bg-white p-5 rounded-2xl border border-indigo-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Quick Edit Headline &amp; Summary</h3>
            <button
              type="button"
              onClick={() => setQuickEditOpen(false)}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              Done
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Job Role</label>
              <input
                type="text"
                value={data.targetRole}
                onChange={e => onUpdateData(prev => ({ ...prev, targetRole: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={data.personalInfo.fullName}
                onChange={e =>
                  onUpdateData(prev => ({
                    ...prev,
                    personalInfo: { ...prev.personalInfo, fullName: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Professional Summary</label>
            <textarea
              rows={2}
              value={data.personalInfo.summary}
              onChange={e =>
                onUpdateData(prev => ({
                  ...prev,
                  personalInfo: { ...prev.personalInfo, summary: e.target.value },
                }))
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500 resize-y"
            />
          </div>
        </div>
      )}

      {/* Single-Column Printable ATS Resume Sheet */}
      <div
        id="resume-content"
        className={`resume-print-area bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 shadow-sm text-slate-800 leading-normal space-y-5 max-w-3xl mx-auto ${
          template === 'indigo'
            ? 'border-t-4 border-t-indigo-600'
            : template === 'minimal'
            ? 'font-sans'
            : 'border-t-4 border-t-slate-900'
        }`}
      >
        {/* Header / Contact Info (Single Column) */}
        <header className="border-b border-slate-200 pb-4 space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {personalInfo.fullName?.trim() || 'Candidate Name'}
          </h1>

          {data.targetRole?.trim() && (
            <p className={`text-sm font-semibold ${template === 'indigo' ? 'text-indigo-700' : 'text-slate-700'}`}>
              {data.targetRole.trim()}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 pt-1">
            {personalInfo.email?.trim() && (
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-500" />
                {personalInfo.email.trim()}
              </span>
            )}
            {personalInfo.phone?.trim() && (
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-500" />
                {personalInfo.phone.trim()}
              </span>
            )}
            {locationStr && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-500" />
                {locationStr}
              </span>
            )}
            {personalInfo.linkedInUrl?.trim() && (
              <a
                href={personalInfo.linkedInUrl}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1 ${linkStyles}`}
              >
                <Linkedin className="w-3 h-3" />
                LinkedIn
              </a>
            )}
            {personalInfo.gitHubUrl?.trim() && (
              <a
                href={personalInfo.gitHubUrl}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1 ${linkStyles}`}
              >
                <Github className="w-3 h-3" />
                GitHub
              </a>
            )}
            {personalInfo.portfolioUrl?.trim() && (
              <a
                href={personalInfo.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1 ${linkStyles}`}
              >
                <Globe className="w-3 h-3" />
                Portfolio
              </a>
            )}
          </div>
        </header>

        {/* Professional Summary & Objective */}
        {(personalInfo.summary?.trim() || personalInfo.careerObjective?.trim()) && (
          <section className="space-y-1.5">
            <h2 className={headingStyles}>Professional Summary</h2>
            {personalInfo.summary?.trim() && (
              <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                {personalInfo.summary.trim()}
              </p>
            )}
            {personalInfo.careerObjective?.trim() && (
              <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Career Objective: </strong>
                {personalInfo.careerObjective.trim()}
              </p>
            )}
          </section>
        )}

        {/* Education (Single Column, Multi-Entry) */}
        {educations.length > 0 && (
          <section className="space-y-2.5">
            <h2 className={headingStyles}>Education</h2>
            <div className="space-y-2.5">
              {educations.map((edu, idx) => {
                const timeline =
                  edu.startYear?.trim() || edu.endYear?.trim()
                    ? `${edu.startYear?.trim() || ''}${edu.startYear && edu.endYear ? ' – ' : ''}${edu.endYear?.trim() || ''}`
                    : edu.semesterOrGradYear?.trim() || edu.graduationYear?.trim() || '';
                return (
                  <div key={edu.id || idx} className="text-xs space-y-0.5">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <span className="font-bold text-slate-900 text-[13px]">
                        {edu.collegeName || 'University / College'}
                      </span>
                      {timeline && (
                        <span className="text-slate-600 font-medium tabular-nums">{timeline}</span>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-slate-700">
                      <span>
                        {[edu.degree, edu.branch].filter(Boolean).join(' in ')}
                      </span>
                      {edu.score && (
                        <span className="font-semibold text-slate-900 tabular-nums">{edu.score}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Technical Skills (Single Column List) */}
        {skillRows.length > 0 && (
          <section className="space-y-1.5">
            <h2 className={headingStyles}>Technical Skills</h2>
            <div className="space-y-1 text-xs">
              {skillRows.map((row, idx) => (
                <div key={idx}>
                  <strong className="text-slate-900">{row.label}: </strong>
                  <span className="text-slate-700">{row.items.join(', ')}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experience & Internships (If provided) */}
        {experiences.length > 0 && (
          <section className="space-y-3">
            <h2 className={headingStyles}>Experience &amp; Internships</h2>
            <div className="space-y-3">
              {experiences.map(exp => (
                <div key={exp.id} className="text-xs space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 font-bold text-slate-900">
                    <span>
                      {exp.jobRole} {exp.companyName ? `— ${exp.companyName}` : ''}
                    </span>
                    {exp.duration && (
                      <span className="text-slate-600 font-medium tabular-nums">{exp.duration}</span>
                    )}
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700 leading-relaxed">
                    {exp.description?.trim() && <li>{exp.description.trim()}</li>}
                    {exp.achievements?.trim() && (
                      <li>
                        <strong className="text-slate-900">Key Achievement: </strong>
                        {exp.achievements.trim()}
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section className="space-y-3">
            <h2 className={headingStyles}>Projects</h2>
            <div className="space-y-3">
              {projects.map(proj => (
                <div key={proj.id} className="text-xs space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div>
                      <span className="font-bold text-slate-900 text-[13px]">{proj.title}</span>
                      {proj.role?.trim() && (
                        <span className="text-slate-600 font-medium"> · {proj.role.trim()}</span>
                      )}
                    </div>
                    {proj.projectLink?.trim() && (
                      <a
                        href={proj.projectLink}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center gap-1 text-[11px] ${linkStyles}`}
                      >
                        <span>Project Link</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                  {proj.technologies?.length > 0 && (
                    <div className="text-[11px] text-slate-700">
                      <strong className="text-slate-900">Technologies:</strong> {proj.technologies.join(', ')}
                    </div>
                  )}
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700 leading-relaxed">
                    {proj.description?.trim() && <li>{proj.description.trim()}</li>}
                    {proj.achievements?.trim() && (
                      <li>
                        <strong className="text-slate-900">Achievement: </strong>
                        {proj.achievements.trim()}
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications (Single Column Bulleted) */}
        {certifications.length > 0 && (
          <section className="space-y-1.5">
            <h2 className={headingStyles}>Certifications</h2>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
              {certifications.map(c => {
                const dateLabel = c.completionDate?.trim() || c.year?.trim();
                return (
                  <li key={c.id}>
                    <strong className="text-slate-900">{c.name}</strong>
                    {c.issuingOrganization ? ` — ${c.issuingOrganization}` : ''}
                    {dateLabel ? ` (${dateLabel})` : ''}
                    {c.credentialLink?.trim() && (
                      <>
                        {' · '}
                        <a
                          href={c.credentialLink}
                          target="_blank"
                          rel="noreferrer"
                          className={linkStyles}
                        >
                          Verify
                        </a>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Achievements & Activities */}
        {activityGroups.length > 0 && (
          <section className="space-y-1.5">
            <h2 className={headingStyles}>Achievements &amp; Activities</h2>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
              {activityGroups.map((grp, idx) => (
                <li key={idx}>
                  <strong className="text-slate-900">{grp.label}: </strong>
                  {grp.items.join('; ')}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};
