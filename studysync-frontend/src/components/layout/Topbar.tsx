import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  HardDrive,
  FileCheck2,
  GraduationCap,
  UserCheck,
  ChevronDown,
  LogOut,
  Settings,
  HelpCircle,
  Timer,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useFocus } from '../../context/FocusContext';
import { OfflinePill } from '../common/OfflinePill';

const ROUTE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/home': { title: 'Academic Desk', subtitle: 'Personalized study progress and active syllabus' },
  '/upload': { title: 'Document Ingestion', subtitle: 'Upload syllabi, notes, and past exams for local vectorization' },
  '/index-status': { title: 'Vector Storage & Model Health', subtitle: 'ChromaDB collection management and local Ollama connectivity' },
  '/doubt-solver': { title: 'Offline RAG Doubt Solver', subtitle: 'Grounded question answering citing your local documents' },
  '/notes': { title: 'Multi-Format Smart Notes', subtitle: 'Summaries, Cornell notes, and flashcards generated on-device' },
  '/quiz': { title: 'Adaptive Practice Testing', subtitle: 'Performance-driven quizzes with real-time difficulty adjustment' },
  '/gaps': { title: 'Knowledge Gap Analysis', subtitle: 'Diagnostic topic mastery mapping and weakness tracking' },
  '/focus-session': { title: 'Real-Time Focus Engine', subtitle: 'On-device camera distraction alert and session accountability' },
  '/exam-trends': { title: 'Exam Trend Analyzer', subtitle: 'Historical paper analysis, topic frequency, and question patterns' },
  '/question-paper': { title: 'AI Question Paper Generator', subtitle: 'Syllabus-aligned papers with inline Bloom’s and CO mapping' },
  '/bloom-classification': { title: "Bloom's Taxonomy Classifier", subtitle: 'Cognitive depth breakdown and manual instructor overrides' },
  '/co-mapping': { title: 'Course Outcome (CO) Mapping', subtitle: 'Curriculum outcome attainment matrix and gap coverage' },
  '/review': { title: 'Human-in-the-Loop Review & Export', subtitle: 'Mandatory instructor sign-off queue and formal document export' },
  '/settings': { title: 'System & Account Settings', subtitle: 'Local model endpoints, storage cleanup, and profile' },
};

export const Topbar: React.FC<{ isSidebarCollapsed: boolean }> = ({ isSidebarCollapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, switchRole, logout } = useAuth();
  const { activeDocument } = useApp();
  const { isSessionActive, sessionStatus, secondsRemaining } = useFocus();
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentMeta = ROUTE_TITLES[location.pathname] || {
    title: 'StudySync AI',
    subtitle: 'Offline Academic Learning Platform',
  };

  const isTeacher = user?.role === 'TEACHER';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    // Navigate to doubt solver with query pre-filled
    navigate(`/doubt-solver?q=${encodeURIComponent(searchQuery)}`);
    setSearchQuery('');
  };

  return (
    <header
      className={`
        sticky top-0 z-20 h-16 bg-paper/95 backdrop-blur-md border-b border-paper-border
        transition-all duration-200 ease-in-out px-4 md:px-6 flex items-center justify-between gap-4
        ${isSidebarCollapsed ? 'md:ml-20' : 'md:ml-64'}
      `}
    >
      {/* Title & Context */}
      <div className="flex-1 min-w-0">
        <h1 className="font-serif text-lg font-bold text-navy truncate leading-tight">
          {currentMeta.title}
        </h1>
        <p className="hidden lg:block text-xs text-ink-500 truncate">
          {currentMeta.subtitle}
        </p>
      </div>

      {/* Global Search Bar */}
      <form onSubmit={handleSearch} className="hidden sm:flex items-center relative max-w-xs w-full">
        <Search className="w-4 h-4 absolute left-3 text-ink-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Ask or search your indexed notes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-paper-border rounded-lg text-navy placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 shadow-subtle"
        />
      </form>

      {/* Action Controls */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Active Document Indicator */}
        {activeDocument && (
          <div
            className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-paper-desk border border-paper-border text-xs text-ink-700 max-w-[200px] truncate"
            title={`Active Document: ${activeDocument.filename}`}
          >
            <FileCheck2 className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
            <span className="truncate">{activeDocument.filename}</span>
          </div>
        )}

        {/* Live Focus Session Pill */}
        {isSessionActive && (
          <Link
            to="/focus-session"
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all shadow-subtle ${
              sessionStatus === 'distracted'
                ? 'bg-coral-50 border-coral-400 text-coral-700 animate-pulse'
                : sessionStatus === 'paused'
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-sage-50 border-sage-300 text-sage-800 hover:bg-sage-100'
            }`}
            title="Active Focus Session — Click to open desk"
          >
            <span className={`w-2 h-2 rounded-full ${
              sessionStatus === 'distracted'
                ? 'bg-coral-600 animate-ping'
                : sessionStatus === 'paused'
                ? 'bg-amber-500'
                : 'bg-sage-600'
            }`} />
            <span className="font-mono text-xs">{formatTime(secondsRemaining)}</span>
            <span className="text-[10px] uppercase tracking-wider opacity-75 font-bold">
              {sessionStatus === 'distracted' ? 'Alert' : 'Focus'}
            </span>
          </Link>
        )}

        {/* Offline Badge */}
        <OfflinePill showDetails={false} />

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-paper-desk transition-colors focus:outline-none"
          >
            <div className="w-7 h-7 rounded-full bg-navy text-paper flex items-center justify-center font-bold text-xs">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
            </div>
            <span className="hidden md:inline text-xs font-medium text-navy">
              {user?.name || 'Account'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-ink-400" />
          </button>

          {profileOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
              <div className="absolute right-0 mt-2 w-56 bg-white border border-paper-border rounded-xl shadow-elevated z-40 py-2 text-xs divide-y divide-paper-border/60 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-4 py-2.5">
                  <p className="font-semibold text-navy truncate">{user?.name || 'Academic Scholar'}</p>
                  <p className="text-[11px] text-ink-500 truncate">{user?.email || 'Local User'}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    {user?.role || 'STUDENT'}
                  </span>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      switchRole(isTeacher ? 'STUDENT' : 'TEACHER');
                      setProfileOpen(false);
                      navigate('/home');
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-paper-desk flex items-center justify-between text-navy"
                  >
                    <span className="flex items-center gap-2">
                      {isTeacher ? <UserCheck className="w-4 h-4 text-sage-600" /> : <GraduationCap className="w-4 h-4 text-amber-600" />}
                      Switch to {isTeacher ? 'Student View' : 'Instructor View'}
                    </span>
                  </button>
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="w-full text-left px-4 py-2 hover:bg-paper-desk flex items-center gap-2 text-navy"
                  >
                    <Settings className="w-4 h-4 text-ink-500" />
                    Account & Local Models
                  </Link>
                  <Link
                    to="/index-status"
                    onClick={() => setProfileOpen(false)}
                    className="w-full text-left px-4 py-2 hover:bg-paper-desk flex items-center gap-2 text-navy"
                  >
                    <HardDrive className="w-4 h-4 text-ink-500" />
                    Local Storage Status
                  </Link>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      logout();
                      setProfileOpen(false);
                      navigate('/login');
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-coral-50 text-coral-600 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
