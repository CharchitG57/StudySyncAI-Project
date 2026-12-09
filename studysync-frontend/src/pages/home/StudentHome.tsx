import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  HelpCircle,
  FileText,
  CheckSquare,
  BarChart3,
  Timer,
  BookOpen,
  ArrowRight,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  HardDrive,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useFocus } from '../../context/FocusContext';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { KnowledgeRadar } from '../../components/widgets/KnowledgeRadar';
import { OfflinePill } from '../../components/common/OfflinePill';

export const StudentHome: React.FC = () => {
  const { user } = useAuth();
  const { documents, activeDocument, setActiveDocument } = useApp();
  const { weeklyFocusMinutes, studyDaysThisWeek, totalDistractionsCaught, longestStreakMinutes } = useFocus();
  const navigate = useNavigate();

  const sampleGaps = [
    { topic: 'Binary Search Trees', percentage: 42, status: 'Weak' as const },
    { topic: 'Graph Traversals', percentage: 55, status: 'Weak' as const },
    { topic: 'Hash Tables', percentage: 88, status: 'Strong' as const },
    { topic: 'AVL Rotations', percentage: 38, status: 'Very Weak' as const },
    { topic: 'Dynamic Programming', percentage: 72, status: 'Good' as const },
  ];

  const studentModules = [
    {
      to: '/upload',
      title: 'Document Ingestion',
      desc: 'Add textbooks, slides & notes to local index',
      icon: UploadCloud,
      stat: `${documents.length} indexed files`,
      color: 'amber',
    },
    {
      to: '/doubt-solver',
      title: 'Offline Doubt Solver',
      desc: 'Ask questions citing your local syllabus',
      icon: HelpCircle,
      stat: 'Grounding citations active',
      color: 'sage',
    },
    {
      to: '/notes',
      title: 'Smart Notes',
      desc: 'Generate Cornell notes & flashcards',
      icon: FileText,
      stat: '3 formats available',
      color: 'amber',
    },
    {
      to: '/quiz',
      title: 'Adaptive Quiz',
      desc: 'Test recall with shifting difficulty',
      icon: CheckSquare,
      stat: 'Last score: 82%',
      color: 'sage',
    },
    {
      to: '/gaps',
      title: 'Knowledge Gaps',
      desc: 'Identify weak topics across exams',
      icon: BarChart3,
      stat: '2 weak topics flagged',
      color: 'coral',
    },
    {
      to: '/focus-session',
      title: 'Focus Engine',
      desc: 'Webcam distraction & phone alert monitor',
      icon: Timer,
      stat: `${weeklyFocusMinutes} mins focused`,
      color: 'coral',
    },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Welcome Greeting Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">Student Scholar Desk</span>
            <Badge variant="sage" size="sm" dot>Offline Ready</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Welcome back, {user?.name || 'Scholar'}
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            You've studied on <span className="font-semibold text-navy">{studyDaysThisWeek} of 7 days</span> this week ({weeklyFocusMinutes} total focused minutes).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/doubt-solver">
            <Button variant="primary" size="sm" leftIcon={<HelpCircle className="w-4 h-4" />}>
              Ask Doubt
            </Button>
          </Link>
          <Link to="/focus-session">
            <Button variant="coral" size="sm" leftIcon={<Timer className="w-4 h-4" />}>
              Start Focus Session
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. "Continue Where You Left Off" Banner Card */}
      {activeDocument && (
        <div className="academic-card p-5 bg-gradient-to-r from-amber-500/10 via-white to-white border-amber-300/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-amber-500 text-navy-dark shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                Continue Where You Left Off
              </span>
              <h3 className="font-serif text-base font-bold text-navy truncate max-w-md">
                {activeDocument.filename}
              </h3>
              <p className="text-xs text-ink-500 mt-0.5">
                {activeDocument.chunk_count} local vector chunks indexed in ChromaDB.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Link to="/doubt-solver">
              <Button variant="outline" size="sm">
                Ask Questions
              </Button>
            </Link>
            <Link to="/notes">
              <Button variant="primary" size="sm">
                Generate Notes
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* 3. Six Quick-Action Modules Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-lg font-bold text-navy">Study Modules</h3>
          <span className="text-xs text-ink-500">All modules run on local offline index</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {studentModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.to} to={mod.to} className="group">
                <Card hoverLift className="p-5 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                          mod.color === 'amber'
                            ? 'bg-amber-50 text-amber-600 border border-amber-200'
                            : mod.color === 'sage'
                            ? 'bg-sage-50 text-sage-600 border border-sage-200'
                            : 'bg-coral-50 text-coral-600 border border-coral-200'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-semibold text-ink-500 bg-paper-desk px-2 py-0.5 rounded border border-paper-border">
                        {mod.stat}
                      </span>
                    </div>

                    <h4 className="font-serif font-bold text-base text-navy group-hover:text-amber-700 transition-colors">
                      {mod.title}
                    </h4>
                    <p className="text-xs text-ink-500 mt-1 leading-relaxed">
                      {mod.desc}
                    </p>
                  </div>

                  <div className="pt-4 mt-2 border-t border-paper-border/60 flex items-center justify-between text-xs font-semibold text-amber-600 group-hover:text-amber-700">
                    <span>Open Module</span>
                    <ChevronRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 4. Knowledge Gap Radar + Streak/Focus Summary Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Knowledge Gap Radar Widget */}
        <div className="lg:col-span-7">
          <Card className="p-6 h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-serif text-lg font-bold text-navy">Knowledge Gap Summary</h3>
                  <p className="text-xs text-ink-500">Evaluated from your recent adaptive quiz answers</p>
                </div>
                <Link to="/gaps">
                  <Button variant="ghost" size="sm">
                    Full Map &rarr;
                  </Button>
                </Link>
              </div>

              <div className="py-2">
                <KnowledgeRadar topics={sampleGaps} />
              </div>
            </div>

            {/* Quick Practice Shortcut */}
            <div className="mt-4 pt-4 border-t border-paper-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-coral-50/30 p-3 rounded-lg border border-coral-200/60">
              <div>
                <p className="text-xs font-semibold text-coral-800">
                  Top Flagged Gap: AVL Rotations (38% mastery)
                </p>
                <p className="text-[11px] text-ink-600">
                  Missed 3 questions in recent test attempts.
                </p>
              </div>
              <Link to="/quiz?topic=AVL%20Rotations">
                <Button variant="coral" size="sm">
                  Practice This Topic
                </Button>
              </Link>
            </div>
          </Card>
        </div>

        {/* Study Streak & Focus Summary Widget */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-lg font-bold text-navy">Focus & Streak</h3>
              <Badge variant="coral" size="sm">Active Monitor</Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="p-3.5 rounded-xl bg-paper-desk border border-paper-border text-center">
                <span className="text-2xl font-serif font-bold text-navy">{weeklyFocusMinutes}</span>
                <p className="text-[11px] text-ink-500 mt-0.5">Focus mins this week</p>
              </div>
              <div className="p-3.5 rounded-xl bg-paper-desk border border-paper-border text-center">
                <span className="text-2xl font-serif font-bold text-sage-700">{longestStreakMinutes}m</span>
                <p className="text-[11px] text-ink-500 mt-0.5">Longest streak</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-paper-border/60">
                <span className="text-ink-600">Distractions caught</span>
                <span className="font-bold text-navy">{totalDistractionsCaught} nudges</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-paper-border/60">
                <span className="text-ink-600">Session resets</span>
                <span className="font-bold text-coral-600">0 (honesty intact)</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-ink-600">Camera monitoring</span>
                <span className="text-sage-700 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> 100% On-Device
                </span>
              </div>
            </div>

            <Link to="/focus-session" className="block mt-5">
              <Button variant="outline" size="sm" className="w-full">
                Launch Focus Session
              </Button>
            </Link>
          </Card>

          {/* Recent Activity Mini-Feed */}
          <Card className="p-5">
            <h4 className="font-serif font-bold text-sm text-navy mb-3">Recent Activity</h4>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="w-2 h-2 rounded-full bg-sage-500 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-medium text-navy">Generated Cornell Study Notes</p>
                  <p className="text-[10px] text-ink-500">CS301_Trees_Graphs.pdf • 2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-2 h-2 rounded-full bg-amber-500 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-medium text-navy">Completed Adaptive Practice Test</p>
                  <p className="text-[10px] text-ink-500">Scored 8/10 (80%) • Yesterday</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-2 h-2 rounded-full bg-navy mt-1 flex-shrink-0" />
                <div>
                  <p className="font-medium text-navy">Uploaded & Indexed Chapter 3</p>
                  <p className="text-[10px] text-ink-500">48 chunks stored in local ChromaDB • 2 days ago</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
