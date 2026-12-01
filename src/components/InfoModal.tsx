import React, { useState } from 'react';
import { X, Mail, ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';

export type InfoModalType = 'contact' | 'privacy' | 'terms' | null;

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ type, onClose }) => {
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [sent, setSent] = useState(false);

  if (!type) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactEmail.trim() || !contactMsg.trim()) return;
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setContactEmail('');
      setContactMsg('');
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white rounded-3xl border border-indigo-100 shadow-2xl p-6 sm:p-8 space-y-5 max-h-[85vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {type === 'contact' && (
          <>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Contact ResumePro AI</h3>
                <p className="text-xs text-slate-500">Questions, feedback, or academic support</p>
              </div>
            </div>

            {sent ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-sm font-semibold text-emerald-900">Message recorded! Thank you for reaching out.</p>
              </div>
            ) : (
              <form onSubmit={handleSend} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Your Email</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={e => setContactEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={contactMsg}
                    onChange={e => setContactMsg(e.target.value)}
                    placeholder="How can we help improve your resume workflow?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500 resize-y"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm cursor-pointer"
                >
                  Send Message
                </button>
              </form>
            )}
          </>
        )}

        {type === 'privacy' && (
          <>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Privacy Policy</h3>
                <p className="text-xs text-slate-500">Privacy-conscious resume processing</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                <strong>In-Memory Processing:</strong> Uploaded PDF and DOCX resumes are parsed strictly in temporary server memory for text extraction and ATS scoring. Files are never persisted to disk or shared with third-party recruiters.
              </p>
              <p>
                <strong>Local Browser Storage:</strong> Your form drafts and optional local account preferences stay inside your browser&apos;s storage and can be reset at any time.
              </p>
              <p>
                <strong>Server-Side AI Keys:</strong> Any AI-assisted suggestion calls are routed securely through the backend server without exposing credentials to the client.
              </p>
            </div>
          </>
        )}

        {type === 'terms' && (
          <>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Terms and Conditions</h3>
                <p className="text-xs text-slate-500">Score estimates and usage guidelines</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                <strong>Estimated Evaluations:</strong> All Resume Scores and ATS Compatibility percentages generated by ResumePro AI are algorithmic estimates derived from keyword matching, structure checks, and standard formatting heuristics.
              </p>
              <p>
                <strong>No Employment Guarantee:</strong> ResumePro AI is an educational and preparation tool. Scores do not represent a proprietary employer ATS score and do not guarantee interviews or job selection.
              </p>
              <p>
                <strong>Candidate Responsibility:</strong> Users are responsible for verifying that all dates, skills, and achievements on their final resume remain accurate and truthful.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
