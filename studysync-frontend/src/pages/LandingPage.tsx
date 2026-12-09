import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UploadCloud,
  HelpCircle,
  FileText,
  CheckSquare,
  BarChart3,
  Timer,
  ShieldCheck,
  HardDrive,
  BookOpen,
  ArrowRight,
  Sparkles,
  Layers,
  Network,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  GraduationCap,
  ChevronRight,
  Eye,
  Lock,
  TrendingUp,
  FileEdit,
} from 'lucide-react';

import { LandingNav } from '../components/layout/LandingNav';
import { LandingFooter } from '../components/layout/LandingFooter';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const LandingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'student' | 'instructor'>('student');
  const [demoPrompt, setDemoPrompt] = useState('Explain Dijkstra algorithm vs BFS');
  const [demoAnswer, setDemoAnswer] = useState(
    'In unweighted graphs, Breadth-First Search (BFS) explores uniformly level-by-level to yield the optimal shortest path in O(V + E) time. When edge weights differ, BFS fails to guarantee optimality because an edge with weight 10 might be taken before an alternative 2-edge path with weight 1 + 2 = 3. In that case, Dijkstra’s priority-queue algorithm is mathematically required.'
  );

  return (
    <div className="min-h-screen bg-paper text-navy flex flex-col font-sans selection:bg-amber-200">
      <LandingNav />

      {/* 2. Hero Section */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sage-50 border border-sage-200 text-sage-800 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-sage-500 animate-ping" />
                <span>100% On-Device Academic RAG</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-navy leading-[1.15]">
                Your notes, your doubts, your pace —{' '}
                <span className="text-amber-600 underline decoration-amber-300 underline-offset-4">
                  answered offline.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-ink-600 max-w-xl leading-relaxed">
                Everything runs on locally indexed course material. No data leaves your machine unless you choose to sync. Experience instantaneous syllabus-grounded doubt solving, multi-format notes, and honest focus monitoring.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to="/signup">
                  <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Start studying free
                  </Button>
                </Link>
                <a href="#how-it-works">
                  <Button variant="outline" size="lg">
                    See how it works
                  </Button>
                </a>
              </div>

              {/* Offline Assurance Note */}
              <p className="text-xs text-ink-400 flex items-center gap-1.5 pt-1">
                <Lock className="w-3.5 h-3.5 text-sage-600" />
                Zero cloud dependencies. Compatible with your university syllabus.
              </p>
            </div>

            {/* Right: Realistic Product Mockup (Doubt Solver mid-conversation) */}
            <div className="lg:col-span-5">
              <div className="academic-card p-5 shadow-elevated bg-white border-2 border-paper-border relative">
                {/* Window Header */}
                <div className="flex items-center justify-between pb-3 border-b border-paper-border text-xs mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-coral-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-sage-400" />
                    <span className="ml-2 font-medium text-navy font-serif">StudySync Doubt Solver</span>
                  </div>
                  <Badge variant="sage" size="sm" dot>Offline RAG</Badge>
                </div>

                {/* Scope pill */}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-paper-desk border border-paper-border text-[11px] text-ink-600 mb-4">
                  <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                  <span>Scoped to: <strong>CS301_Trees_Graphs.pdf</strong> (Chunk #18-24)</span>
                </div>

                {/* User Prompt */}
                <div className="flex justify-end mb-3">
                  <div className="bg-navy text-paper px-3.5 py-2 rounded-xl rounded-tr-none text-xs max-w-[85%]">
                    {demoPrompt}
                  </div>
                </div>

                {/* AI Grounded Response */}
                <div className="flex justify-start mb-4">
                  <div className="bg-paper-desk border border-paper-border p-3.5 rounded-xl rounded-tl-none text-xs space-y-2 text-navy max-w-[95%]">
                    <p className="leading-relaxed font-sans">{demoAnswer}</p>

                    {/* Expandable Source Excerpt Chips */}
                    <div className="pt-2 border-t border-paper-border/60">
                      <p className="text-[10px] uppercase font-bold text-sage-700 tracking-wider mb-1">
                        Grounding Citations (Local ChromaDB):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-sage-50 text-sage-800 border border-sage-200 text-[10px] font-mono">
                          CS301_Unit1.pdf § 3.2 (p. 42)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-sage-50 text-sage-800 border border-sage-200 text-[10px] font-mono">
                          Dijkstra_Proof_Lemma_4.1
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Input simulator */}
                <div className="relative flex items-center">
                  <input
                    type="text"
                    disabled
                    value="Ask follow-up question..."
                    className="w-full pl-3 pr-20 py-2 text-xs bg-paper-desk border border-paper-border rounded-lg text-ink-400"
                  />
                  <span className="absolute right-2 px-2 py-1 bg-amber-500 text-navy font-semibold text-[10px] rounded">
                    Exam Mode
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Trust / Offline Strip */}
      <section className="bg-paper-desk border-y border-paper-border py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-navy">
              <ShieldCheck className="w-4 h-4 text-sage-600" />
              <span>Works without internet</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-navy">
              <HardDrive className="w-4 h-4 text-sage-600" />
              <span>Your files never leave your device</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-navy">
              <BookOpen className="w-4 h-4 text-sage-600" />
              <span>Built for real syllabi</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-navy">
              <GraduationCap className="w-4 h-4 text-sage-600" />
              <span>Made with students and instructors</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Feature Showcase Grid */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <Badge variant="amber" size="md">Core Student Toolkit</Badge>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-navy">
            Academic intelligence that respects your device.
          </h2>
          <p className="text-sm text-ink-600">
            Engineered from first principles for deep syllabus comprehension, active recall, and distraction-free study.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Document Upload */}
          <div className="academic-card p-6 hover-lift flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 border border-amber-200">
                <UploadCloud className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-navy mb-2">Document Ingestion & Chunking</h3>
              <p className="text-xs text-ink-600 leading-relaxed mb-4">
                Drag-and-drop your textbooks, lecture slides, and notes. PDF, DOCX, and text files are extracted, chunked, and stored locally in seconds.
              </p>
            </div>
            <Link to="/upload" className="text-xs font-semibold text-amber-600 hover:text-amber-700 inline-flex items-center gap-1">
              Explore ingestion <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 2: Offline Doubt Solving */}
          <div className="academic-card p-6 hover-lift flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-sage-50 text-sage-600 flex items-center justify-center mb-4 border border-sage-200">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-navy mb-2">Offline RAG Doubt Solver</h3>
              <p className="text-xs text-ink-600 leading-relaxed mb-4">
                Ask challenging questions and receive answers strictly grounded in your course material with visible chapter citations—no hallucinations.
              </p>
            </div>
            <Link to="/doubt-solver" className="text-xs font-semibold text-sage-600 hover:text-sage-700 inline-flex items-center gap-1">
              Ask your material <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 3: Smart Notes */}
          <div className="academic-card p-6 hover-lift flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 border border-amber-200">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-navy mb-2">Multi-Format Smart Notes</h3>
              <p className="text-xs text-ink-600 leading-relaxed mb-4">
                Instantly transform hundreds of pages into Cornell notes, summary sheets, outline bullets, or interactive spaced-repetition flashcards.
              </p>
            </div>
            <Link to="/notes" className="text-xs font-semibold text-amber-600 hover:text-amber-700 inline-flex items-center gap-1">
              Generate notes <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 4: Adaptive Quizzes */}
          <div className="academic-card p-6 hover-lift flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-sage-50 text-sage-600 flex items-center justify-center mb-4 border border-sage-200">
                <CheckSquare className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-navy mb-2">Adaptive Practice Testing</h3>
              <p className="text-xs text-ink-600 leading-relaxed mb-4">
                Test your mastery with questions that dynamically shift in difficulty as you answer. Immediate explanations highlight syllabus excerpts.
              </p>
            </div>
            <Link to="/quiz" className="text-xs font-semibold text-sage-600 hover:text-sage-700 inline-flex items-center gap-1">
              Practice test <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 5: Knowledge Gap Analysis */}
          <div className="academic-card p-6 hover-lift flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-coral-50 text-coral-600 flex items-center justify-center mb-4 border border-coral-200">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-navy mb-2">Knowledge Gap Radar</h3>
              <p className="text-xs text-ink-600 leading-relaxed mb-4">
                Identifies syllabus weaknesses across past quizzes. One click pre-configures a targeted practice session on your lowest-scoring topics.
              </p>
            </div>
            <Link to="/gaps" className="text-xs font-semibold text-coral-600 hover:text-coral-700 inline-flex items-center gap-1">
              Analyze gaps <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 6: Focus Engine */}
          <div className="academic-card p-6 hover-lift flex flex-col justify-between border-coral-200 bg-coral-50/20">
            <div>
              <div className="w-12 h-12 rounded-xl bg-coral-50 text-coral-600 flex items-center justify-center mb-4 border border-coral-200">
                <Timer className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-navy mb-2">Real-Time Focus Engine</h3>
              <p className="text-xs text-ink-600 leading-relaxed mb-4">
                Monitors on-device webcam activity for phone distraction. Gentle nudges refocus your attention; ignored distractions reset session time to zero.
              </p>
            </div>
            <Link to="/focus-session" className="text-xs font-semibold text-coral-600 hover:text-coral-700 inline-flex items-center gap-1">
              Start session <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. "How It Works" Walkthrough */}
      <section id="how-it-works" className="py-20 bg-paper-desk border-y border-paper-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
            <Badge variant="sage" size="md">Local Lifecycle</Badge>
            <h2 className="font-serif text-3xl font-bold text-navy">How StudySync AI Works</h2>
            <p className="text-xs text-ink-600">A connected 4-step pipeline that runs entirely on your local machine.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Step 1 */}
            <div className="space-y-3 text-center">
              <div className="w-12 h-12 rounded-full bg-amber-500 text-navy font-bold font-serif text-lg mx-auto flex items-center justify-center shadow-sm">
                1
              </div>
              <h4 className="font-serif font-bold text-base text-navy">Upload Material</h4>
              <p className="text-xs text-ink-600 leading-relaxed">
                Add PDFs, lecture slides, or lecture notes. Tag by course and subject.
              </p>
            </div>

            {/* Step 2 */}
            <div className="space-y-3 text-center">
              <div className="w-12 h-12 rounded-full bg-sage-500 text-white font-bold font-serif text-lg mx-auto flex items-center justify-center shadow-sm">
                2
              </div>
              <h4 className="font-serif font-bold text-base text-navy">Local Vector Index</h4>
              <p className="text-xs text-ink-600 leading-relaxed">
                Text is split into semantic chunks and embedded into local ChromaDB storage.
              </p>
            </div>

            {/* Step 3 */}
            <div className="space-y-3 text-center">
              <div className="w-12 h-12 rounded-full bg-amber-500 text-navy font-bold font-serif text-lg mx-auto flex items-center justify-center shadow-sm">
                3
              </div>
              <h4 className="font-serif font-bold text-base text-navy">Solve, Note & Quiz</h4>
              <p className="text-xs text-ink-600 leading-relaxed">
                Query with RAG citations, generate revision sheets, and take adaptive tests.
              </p>
            </div>

            {/* Step 4 */}
            <div className="space-y-3 text-center">
              <div className="w-12 h-12 rounded-full bg-navy text-paper font-bold font-serif text-lg mx-auto flex items-center justify-center shadow-sm">
                4
              </div>
              <h4 className="font-serif font-bold text-base text-navy">Track Syllabus Mastery</h4>
              <p className="text-xs text-ink-600 leading-relaxed">
                Knowledge gap radar visualizes weak topics and suggests targeted practice.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. For Instructors Section */}
      <section id="instructors" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="academic-card p-8 lg:p-12 border-2 border-amber-200/80 bg-gradient-to-br from-white via-white to-amber-50/30 shadow-elevated">
          <div className="max-w-3xl space-y-4 mb-10">
            <Badge variant="amber" size="md">For Faculty & Instructors</Badge>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-navy">
              A Connected Curriculum & Assessment Pipeline
            </h2>
            <p className="text-sm text-ink-600 leading-relaxed">
              Exam preparation shouldn’t take weeks of manual cross-referencing. StudySync connects trend analysis, question generation, Bloom’s taxonomy classification, and Course Outcome (CO) mapping into one coherent workflow—anchored by mandatory human-in-the-loop review before anything is exported.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="p-4 rounded-xl bg-white border border-paper-border space-y-2">
              <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-sm text-navy">1. Exam Trend Analysis</h4>
              <p className="text-xs text-ink-500">Analyze 5+ years of past papers for topic repetition and weightage drift.</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-paper-border space-y-2">
              <div className="w-9 h-9 rounded-lg bg-sage-100 text-sage-700 flex items-center justify-center">
                <FileEdit className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-sm text-navy">2. Question Paper AI</h4>
              <p className="text-xs text-ink-500">Draft full exam papers with sections, marks, and difficulty ratios.</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-paper-border space-y-2">
              <div className="w-9 h-9 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-sm text-navy">3. Bloom’s & CO Tagging</h4>
              <p className="text-xs text-ink-500">Auto-classify cognitive depth (Remember to Create) and map to CO1–CO6.</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-paper-border space-y-2 border-sage-300 bg-sage-50/30">
              <div className="w-9 h-9 rounded-lg bg-sage-600 text-white flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-sm text-navy">4. Human-in-the-Loop Review</h4>
              <p className="text-xs text-ink-500">Side-by-side diff review, manual overrides, and signed PDF/DOCX export.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-paper-border">
            <p className="text-xs text-ink-500 italic">
              AI questions are drafts until signed off by the instructor with an official audit trail.
            </p>
            <Link to="/login">
              <Button variant="navy" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Try Instructor Workflow
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Focus Engine Spotlight */}
      <section id="focus-engine" className="py-20 bg-paper-desk border-t border-paper-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left explanation */}
            <div className="lg:col-span-6 space-y-6">
              <Badge variant="coral" size="md">Novel Focus Architecture</Badge>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-navy">
                Real-Time Focus & Phone Distraction Alert Engine
              </h2>
              <p className="text-sm text-ink-600 leading-relaxed">
                Most study timers lie to you by running while you scroll on your phone. StudySync’s Focus Engine uses local on-device computer vision to monitor posture and screen attention without transmitting a single byte of video.
              </p>

              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white border border-paper-border">
                  <div className="p-1 rounded bg-sage-100 text-sage-700 mt-0.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-navy">100% On-Device Camera Inference</p>
                    <p className="text-ink-500">Camera frames are processed in-browser memory and discarded immediately.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg bg-white border border-coral-200">
                  <div className="p-1 rounded bg-coral-100 text-coral-700 mt-0.5">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-navy">Coral Gentle Nudge Alert</p>
                    <p className="text-ink-500">Looking away or picking up a phone triggers an ambient alert with a grace timer.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-lg bg-white border border-coral-300">
                  <div className="p-1 rounded bg-coral-500 text-white mt-0.5">
                    <RotateCcw className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-navy">Honest Session Reset</p>
                    <p className="text-ink-500">Ignored distractions reset elapsed time to zero, keeping your study logs genuine.</p>
                  </div>
                </div>
              </div>

              <Link to="/focus-session">
                <Button variant="coral" size="md">
                  Experience Focus Session
                </Button>
              </Link>
            </div>

            {/* Right: Visual of Alert and Reset state */}
            <div className="lg:col-span-6 space-y-4">
              <div className="academic-card p-6 border-2 border-coral-300 shadow-card bg-coral-50/40">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-coral-700 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" /> Distraction Alert Triggered
                  </span>
                  <span className="text-xs font-mono font-bold text-coral-600 bg-white px-2 py-0.5 rounded border border-coral-200">
                    Grace: 00:08s
                  </span>
                </div>
                <div className="text-center py-6 space-y-3">
                  <p className="text-sm font-semibold text-navy">
                    We noticed you looking away from your notes.
                  </p>
                  <p className="text-xs text-ink-600 max-w-sm mx-auto">
                    Take a deep breath and return your focus. If distraction continues past 15 seconds, the session will reset to keep your effort honest.
                  </p>
                  <div className="pt-2">
                    <Button variant="coral" size="sm">
                      I'm Back Focused
                    </Button>
                  </div>
                </div>
              </div>

              {/* Reset preview pill */}
              <div className="p-4 rounded-xl bg-white border border-paper-border flex items-center justify-between text-xs">
                <span className="text-ink-600">Streak: <strong>24 mins unbroken</strong></span>
                <span className="text-sage-700 font-semibold bg-sage-50 px-2 py-0.5 rounded border border-sage-200">
                  Logged to Weekly Desk
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Social Proof & Honest Testimonials */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-16 space-y-2">
          <Badge variant="neutral" size="md">Academic Community</Badge>
          <h2 className="font-serif text-3xl font-bold text-navy">Tested by Students & Faculty</h2>
          <p className="text-xs text-ink-600">Real feedback from university study sessions and course preparation.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="academic-card p-6 flex flex-col justify-between">
            <p className="text-xs text-ink-700 leading-relaxed italic mb-6">
              "Being able to ask questions directly grounded in our specific professor's notes without internet lag or generic hallucinated answers saved my semester in Data Structures."
            </p>
            <div className="flex items-center gap-3 pt-4 border-t border-paper-border">
              <div className="w-8 h-8 rounded-full bg-amber-500 text-navy font-bold text-xs flex items-center justify-center">
                AS
              </div>
              <div>
                <p className="text-xs font-semibold text-navy">Aarav Sharma</p>
                <p className="text-[10px] text-ink-500">3rd-year Computer Science</p>
              </div>
            </div>
          </div>

          <div className="academic-card p-6 flex flex-col justify-between">
            <p className="text-xs text-ink-700 leading-relaxed italic mb-6">
              "Mapping exam questions to NBA/ABET Course Outcomes used to be a nightmare of spreadsheets. The automatic Bloom's tagging and HITL review queue cut paper generation from 10 hours to 45 minutes."
            </p>
            <div className="flex items-center gap-3 pt-4 border-t border-paper-border">
              <div className="w-8 h-8 rounded-full bg-sage-600 text-white font-bold text-xs flex items-center justify-center">
                PR
              </div>
              <div>
                <p className="text-xs font-semibold text-navy">Dr. Priya Raman</p>
                <p className="text-[10px] text-ink-500">Associate Professor, Systems Engineering</p>
              </div>
            </div>
          </div>

          <div className="academic-card p-6 flex flex-col justify-between">
            <p className="text-xs text-ink-700 leading-relaxed italic mb-6">
              "The Focus Engine is the first tool that actually keeps me honest. When you know a phone pickup will reset your timer, you put the phone in another room."
            </p>
            <div className="flex items-center gap-3 pt-4 border-t border-paper-border">
              <div className="w-8 h-8 rounded-full bg-coral-500 text-white font-bold text-xs flex items-center justify-center">
                MK
              </div>
              <div>
                <p className="text-xs font-semibold text-navy">Maya Kulkarni</p>
                <p className="text-[10px] text-ink-500">2nd-year Information Technology</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Final CTA Band */}
      <section className="bg-navy py-16 text-center text-paper border-t border-navy-light">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight">
            Study with offline focus. Teach with syllabus precision.
          </h2>
          <p className="text-xs sm:text-sm text-ink-300 max-w-lg mx-auto leading-relaxed">
            Join students and professors using on-device intelligence. No subscriptions, no cloud tracking, 100% private.
          </p>
          <div className="pt-2 flex justify-center gap-4">
            <Link to="/signup">
              <Button variant="primary" size="lg">
                Create Free Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 10. Footer */}
      <LandingFooter />
    </div>
  );
};
