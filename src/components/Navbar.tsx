import React, { useState } from 'react';
import { Menu, X, LogIn, LogOut, User as UserIcon, ArrowRight } from 'lucide-react';
import { UserAccount } from '../types/resume';

export type AppView = 'home' | 'ats' | 'form' | 'results' | 'preview' | 'javacode';

interface NavbarProps {
  activeTab: AppView;
  onNavigateSection: (sectionId: string) => void;
  onStartAnalyzing: () => void;
  user: UserAccount | null;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigateSection,
  onStartAnalyzing,
  user,
  onOpenAuth,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="no-print sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-indigo-100/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 h-16 sm:h-[72px]">
          
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-sm shadow-indigo-500/20">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <path d="m9 15 2 2 4-4" />
              </svg>
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              ResumePro <span className="text-indigo-600">AI</span>
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => handleLinkClick('home')}
              className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-indigo-700 ${
                activeTab === 'home' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('features')}
              className="relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-indigo-700"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('how-it-works')}
              className="relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-indigo-700"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('about')}
              className="relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-indigo-700"
            >
              About
            </button>
          </nav>

          {/* Zone 3: Auth & Primary CTA */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
                  <UserIcon className="w-3.5 h-3.5 text-indigo-600" />
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-indigo-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="px-3.5 py-2 text-sm font-semibold text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100/80 border border-indigo-200/70 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign Up
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onStartAnalyzing}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm shadow-indigo-600/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Analyze My Resume</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Hamburger Trigger */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={onStartAnalyzing}
              className="px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg whitespace-nowrap shrink-0"
            >
              Analyze
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(prev => !prev)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-indigo-100 px-4 py-4 space-y-3 shadow-lg">
          <div className="flex flex-col space-y-1">
            <button
              type="button"
              onClick={() => handleLinkClick('home')}
              className="text-left px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('features')}
              className="text-left px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('how-it-works')}
              className="text-left px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('about')}
              className="text-left px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
            >
              About
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            {user ? (
              <>
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <UserIcon className="w-3.5 h-3.5 text-indigo-600" />
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                  className="text-xs font-semibold text-rose-600 px-3 py-2 rounded-lg hover:bg-rose-50"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('login');
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('signup');
                  }}
                  className="flex-1 px-3 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
