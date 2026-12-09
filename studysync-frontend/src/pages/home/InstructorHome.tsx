import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,

  FileEdit,
  Layers,
  Network,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  Clock,
  ArrowRight,
  ChevronRight,
  Sparkles,
  Download,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { teacherApi, proctorApi } from '../../api/client';
import { QuestionPaper, FlaggedAttempt } from '../../types';

export const InstructorHome: React.FC = () => {
  const { user } = useAuth();
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [flaggedAttempts, setFlaggedAttempts] = useState<FlaggedAttempt[]>([]);
  const [isLoading, setIsLoading] = useState(false);


  useEffect(() => {
    async function loadPapers() {
      setIsLoading(true);
      try {
        const list = await teacherApi.listQuestionPapers();
        setPapers(list || []);
      } catch (err) {
        // Fallback sample papers for instant view
        setPapers([
          {
            paper_id: 101,
            subject: 'CS301 Data Structures Midterm',
            total_marks: 50,
            units: ['Trees', 'Graphs', 'Hashing'],
            status: 'Needs review',
            created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
            questions: [
              { id: 1, question_text: 'Define AVL tree rotation invariants.', difficulty: 'easy', question_type: 'Short Answer', marks: 5, blooms_level: 'Remember', co_mapped: 'CO1' },
              { id: 2, question_text: 'Apply Dijkstra algorithm on given weighted graph.', difficulty: 'medium', question_type: 'Long Answer', marks: 10, blooms_level: 'Apply', co_mapped: 'CO2' },
            ],
          },
        ]);
      } finally {
        setIsLoading(false);
      }

      try {
        const flags = await proctorApi.listFlaggedAttempts();
        setFlaggedAttempts(flags || []);
      } catch (e) {
        // ignore offline fallback
      }
    }
    loadPapers();
  }, []);


  const instructorModules = [
    {
      to: '/exam-trends',
      title: 'Exam Trend Analysis',
      desc: 'Analyze 5+ years of past question papers',
      icon: TrendingUp,
      stat: '5 papers analyzed',
      color: 'amber',
    },
    {
      to: '/question-paper',
      title: 'Question Paper AI',
      desc: 'Generate syllabus-aligned exam drafts',
      icon: FileEdit,
      stat: 'Auto-tagged Bloom & CO',
      color: 'sage',
    },
    {
      to: '/bloom-classification',
      title: "Bloom's Taxonomy",
      desc: 'Cognitive depth distribution & overrides',
      icon: Layers,
      stat: '6 levels modeled',
      color: 'purple',
    },
    {
      to: '/co-mapping',
      title: 'Course Outcome Mapping',
      desc: 'Outcome attainment matrix & accreditation',
      icon: Network,
      stat: 'CO1 - CO5 active',
      color: 'amber',
    },
  ];

  const coCoverage = [
    { co: 'CO1: Foundational Data Structures & Invariants', pct: 92, status: 'Adequate' },
    { co: 'CO2: Algorithm Implementation & Shortest Path', pct: 85, status: 'Adequate' },
    { co: 'CO3: Dynamic Programming Optimization', pct: 60, status: 'Moderate' },
    { co: 'CO4: Tree Self-Balancing & Complexity Bounds', pct: 35, status: 'Action Needed' },
    { co: 'CO5: Advanced Graph Partitioning & Cut Vertices', pct: 75, status: 'Adequate' },
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* 1. Instructor Header with Class Context */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">Course Administration</span>
            <Badge variant="navy" size="sm">CS301 — Data Structures</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Instructor Console — {user?.name || 'Dr. Raman'}
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Spring Semester 2026 • 64 enrolled students • Syllabus RAG index synchronized
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/question-paper">
            <Button variant="primary" size="sm" leftIcon={<FileEdit className="w-4 h-4" />}>
              Generate Paper
            </Button>
          </Link>
          <Link to="/review">
            <Button variant="secondary" size="sm" leftIcon={<CheckCircle2 className="w-4 h-4 text-sage-600" />}>
              Review Queue ({papers.length})
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Proctoring Violation Alert Banner */}
      {flaggedAttempts.length > 0 && (
        <div className="academic-card p-5 bg-gradient-to-r from-coral-500/15 via-white to-white border-2 border-coral-500 rounded-2xl shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-coral-500 text-white flex items-center justify-center font-bold shadow-sm flex-shrink-0 animate-pulse">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold text-coral-700 tracking-wider">
                    Exam Integrity Alert
                  </span>
                  <Badge variant="coral" size="sm">
                    {flaggedAttempts.length} Attempt{flaggedAttempts.length > 1 ? 's' : ''} Flagged
                  </Badge>
                </div>
                <h3 className="font-serif text-base font-bold text-navy mt-0.5">
                  Identity mismatches detected during proctored assessments
                </h3>
                <p className="text-xs text-ink-600 mt-1 max-w-xl">
                  Latest: <span className="font-semibold text-navy">{flaggedAttempts[0].student_name}</span> ({flaggedAttempts[0].document_title}) — {flaggedAttempts[0].flagged_reason}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              <Link to="/review">
                <Button variant="primary" size="sm" className="bg-coral-600 hover:bg-coral-700 gap-1.5">
                  <ShieldAlert className="w-4 h-4" /> Inspect Evidence & Adjudicate
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 3. Pending Review Checkpoint Widget */}
      <div className="academic-card p-6 bg-gradient-to-r from-amber-500/10 via-white to-white border-2 border-amber-300">

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-500 text-navy-dark flex items-center justify-center font-bold shadow-sm flex-shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                  Mandatory Human-in-the-Loop Review
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                  {papers.length} pending sign-off
                </span>
              </div>
              <h3 className="font-serif text-base font-bold text-navy mt-0.5">
                AI questions require your signature before export
              </h3>
              <p className="text-xs text-ink-600 max-w-xl mt-1">
                StudySync safeguards academic integrity. Generated exam papers, Bloom's classifications, and CO attainment matrices are never finalized without instructor review.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <Link to="/review">
              <Button variant="navy" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Open Review Queue
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Four Quick-Action Instructor Modules */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-lg font-bold text-navy">Curriculum & Examination Modules</h3>
          <span className="text-xs text-ink-500">Connected exam development pipeline</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {instructorModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.to} to={mod.to} className="group">
                <Card hoverLift className="p-5 h-full flex flex-col justify-between">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-paper-desk text-navy flex items-center justify-center mb-3 border border-paper-border group-hover:bg-amber-500 group-hover:text-navy transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="font-serif font-bold text-base text-navy group-hover:text-amber-700 transition-colors">
                      {mod.title}
                    </h4>
                    <p className="text-xs text-ink-500 mt-1 leading-relaxed">
                      {mod.desc}
                    </p>
                  </div>

                  <div className="pt-4 mt-3 border-t border-paper-border/60 flex items-center justify-between text-xs font-semibold text-amber-600">
                    <span>{mod.stat}</span>
                    <ChevronRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 4. Course Outcome Coverage Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-paper-border">
              <div>
                <h3 className="font-serif text-lg font-bold text-navy">Course Outcome (CO) Attainment Coverage</h3>
                <p className="text-xs text-ink-500">Assessments mapped against accreditation outcomes</p>
              </div>
              <Link to="/co-mapping">
                <Button variant="ghost" size="sm">
                  Outcome Matrix &rarr;
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              {coCoverage.map((item, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-navy">{item.co}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-bold ${
                        item.status === 'Action Needed' ? 'text-coral-600' : 'text-sage-700'
                      }`}>
                        {item.pct}% covered
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                        item.status === 'Action Needed'
                          ? 'bg-coral-50 text-coral-700 border border-coral-200'
                          : 'bg-sage-50 text-sage-700 border border-sage-200'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-paper-border/60 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all duration-700 ${
                        item.status === 'Action Needed' ? 'bg-coral-500' : 'bg-sage-600'
                      }`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-3 rounded-lg bg-coral-50/50 border border-coral-200 flex items-start gap-2.5 text-xs text-coral-800">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-coral-600" />
              <span>
                <strong>Accreditation Flag:</strong> CO4 (Tree Self-Balancing) has less than 40% question coverage this semester. Recommended to include 2 additional questions in the upcoming exam paper.
              </span>
            </div>
          </Card>
        </div>

        {/* Recent Generated Papers List */}
        <div className="lg:col-span-4">
          <Card className="p-6 h-full flex flex-col justify-between">
            <div>
              <h3 className="font-serif text-lg font-bold text-navy mb-1">Generated Papers</h3>
              <p className="text-xs text-ink-500 mb-4">Awaiting sign-off or ready to export</p>

              <div className="space-y-3">
                {papers.map((p) => (
                  <div key={p.paper_id} className="p-3 rounded-xl bg-paper-desk border border-paper-border space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-serif font-bold text-xs text-navy leading-snug">
                        {p.subject}
                      </h4>
                      <Badge variant={p.status === 'Approved' ? 'sage' : 'amber'} size="sm">
                        {p.status || 'Needs review'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-ink-500">
                      <span>{p.total_marks} marks • {p.questions?.length || 5} questions</span>
                      <Link to="/review" className="text-amber-700 font-semibold hover:underline">
                        Review &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-paper-border">
              <Link to="/question-paper" className="block">
                <Button variant="outline" size="sm" className="w-full">
                  Create New Paper
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
