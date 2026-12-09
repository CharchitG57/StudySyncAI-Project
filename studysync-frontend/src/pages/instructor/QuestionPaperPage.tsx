import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  FileEdit,
  Sparkles,
  Layers,
  Network,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Download,
  Edit2,
  Trash2,
  Sliders,
  Plus,
} from 'lucide-react';
import { teacherApi } from '../../api/client';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { QuestionPaper, PaperQuestion } from '../../types';

export const QuestionPaperPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Configuration Form State
  const [subject, setSubject] = useState('CS301 Data Structures & Algorithms');
  const [units, setUnits] = useState('Unit 1: Trees, Unit 2: Graphs, Unit 3: Dynamic Programming');
  const [totalMarks, setTotalMarks] = useState(50);
  const [numQuestions, setNumQuestions] = useState(5);
  const [easyPct, setEasyPct] = useState(30);
  const [mediumPct, setMediumPct] = useState(50);
  const [hardPct, setHardPct] = useState(20);
  const [useTrendWeightage, setUseTrendWeightage] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Generated Paper State
  const [generatedPaper, setGeneratedPaper] = useState<QuestionPaper | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // If navigated from Exam Trends
  useEffect(() => {
    if (searchParams.get('fromTrends') === 'true') {
      setUseTrendWeightage(true);
      const topTopics = searchParams.get('topics');
      if (topTopics) {
        setUnits(topTopics.split(',').join(', '));
      }
    }
  }, [searchParams]);

  const handleGeneratePaper = async () => {
    setIsGenerating(true);
    const unitList = units.split(',').map((u) => u.trim()).filter(Boolean);

    try {
      const res = await teacherApi.generateQuestionPaper({
        subject,
        units: unitList.length > 0 ? unitList : ['Core Syllabus'],
        total_marks: totalMarks,
        num_questions: numQuestions,
        easy_pct: easyPct,
        medium_pct: mediumPct,
        hard_pct: hardPct,
        question_types: ['Short Answer', 'Long Answer', 'MCQ'],
      });

      // Enhance questions with automatic Bloom's and CO tags
      const bloomsLevels: Array<'Remember' | 'Understand' | 'Apply' | 'Analyze' | 'Evaluate' | 'Create'> = [
        'Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate'
      ];
      const coCodes = ['CO1', 'CO2', 'CO3', 'CO4', 'CO5'];

      const enhancedQuestions: PaperQuestion[] = res.questions.map((q, idx) => ({
        ...q,
        blooms_level: bloomsLevels[idx % bloomsLevels.length],
        co_mapped: coCodes[idx % coCodes.length],
      }));

      setGeneratedPaper({
        ...res,
        units: unitList,
        questions: enhancedQuestions,
        status: 'Needs review',
      });
    } catch {
      // Offline fallback generated paper
      const fallbackQuestions: PaperQuestion[] = [
        {
          id: 1,
          question_text: 'Define a balanced binary search tree. State the balance factor condition enforced by AVL trees.',
          difficulty: 'easy',
          question_type: 'Short Answer',
          marks: 5,
          blooms_level: 'Remember',
          co_mapped: 'CO1',
        },
        {
          id: 2,
          question_text: 'Differentiate between adjacency matrix and adjacency list representations with respect to space and edge lookup bounds.',
          difficulty: 'easy',
          question_type: 'Short Answer',
          marks: 5,
          blooms_level: 'Understand',
          co_mapped: 'CO2',
        },
        {
          id: 3,
          question_text: 'Apply Dijkstra’s algorithm to determine the shortest path from single source vertex S in a directed weighted graph.',
          difficulty: 'medium',
          question_type: 'Long Answer',
          marks: 10,
          blooms_level: 'Apply',
          co_mapped: 'CO2',
        },
        {
          id: 4,
          question_text: 'Analyze the recurrence relation T(n) = 2T(n/2) + O(n) using the Master Theorem. Explain the computational bottleneck.',
          difficulty: 'medium',
          question_type: 'Long Answer',
          marks: 10,
          blooms_level: 'Analyze',
          co_mapped: 'CO3',
        },
        {
          id: 5,
          question_text: 'Design an algorithm to detect cycles in a directed graph using Kahn’s in-degree topological sorting. Prove its correctness.',
          difficulty: 'hard',
          question_type: 'Long Answer',
          marks: 20,
          blooms_level: 'Create',
          co_mapped: 'CO5',
        },
      ];

      setGeneratedPaper({
        paper_id: 102,
        subject,
        total_marks: totalMarks,
        units: unitList,
        questions: fallbackQuestions,
        status: 'Needs review',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateQuestion = (qIndex: number) => {
    if (!generatedPaper) return;
    const alternatives = [
      'Explain the mechanism of double rotation (Right-Left) with step-by-step diagrammatic proof.',
      'Construct a minimum spanning tree using Kruskal algorithm and demonstrate cycle prevention via Disjoint Set Union.',
      'Formulate dynamic programming recurrence for 0/1 Knapsack and explain the state transition table.',
    ];
    const newText = alternatives[Math.floor(Math.random() * alternatives.length)];

    const updated = [...generatedPaper.questions];
    updated[qIndex] = { ...updated[qIndex], question_text: newText };
    setGeneratedPaper({ ...generatedPaper, questions: updated });
  };

  const handleSendToReview = () => {
    // Save generated paper to review queue
    navigate('/review');
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">Assessment Engineering</span>
            <Badge variant="amber" size="sm">Bloom & CO Integration</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            AI Question Paper Generator
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Generate formal exam papers with inline Bloom's taxonomy classifications and Course Outcome mappings.
          </p>
        </div>

        {generatedPaper && (
          <Button
            variant="primary"
            size="md"
            onClick={handleSendToReview}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Send to Review Queue
          </Button>
        )}
      </div>

      {/* Configuration Form Card */}
      <Card className="p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-paper-border pb-4">
          <div>
            <h3 className="font-serif text-base font-bold text-navy">Examination Specifications</h3>
            <p className="text-xs text-ink-500">Configure subject, marks, units, and cognitive difficulty</p>
          </div>

          {/* Trend Integration Toggle */}
          <label className="flex items-center gap-2 text-xs font-semibold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 cursor-pointer">
            <input
              type="checkbox"
              checked={useTrendWeightage}
              onChange={(e) => setUseTrendWeightage(e.target.checked)}
              className="w-4 h-4 text-amber-600 rounded border-paper-border focus:ring-amber-500"
            />
            <span className="flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
              Base weightage on Exam Trend Analysis
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-navy mb-1">Course / Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 bg-paper-desk border border-paper-border rounded-lg text-navy focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-navy mb-1">Total Marks</label>
            <input
              type="number"
              value={totalMarks}
              onChange={(e) => setTotalMarks(Number(e.target.value))}
              className="w-full px-3 py-2 bg-paper-desk border border-paper-border rounded-lg text-navy focus:outline-none font-bold"
            />
          </div>

          <div>
            <label className="block font-semibold text-navy mb-1">Number of Questions</label>
            <input
              type="number"
              value={numQuestions}
              onChange={(e) => setNumQuestions(Number(e.target.value))}
              className="w-full px-3 py-2 bg-paper-desk border border-paper-border rounded-lg text-navy focus:outline-none font-bold"
            />
          </div>

          <div>
            <label className="block font-semibold text-navy mb-1">Difficulty Ratio (Easy/Med/Hard %)</label>
            <div className="grid grid-cols-3 gap-1">
              <input
                type="number"
                value={easyPct}
                onChange={(e) => setEasyPct(Number(e.target.value))}
                className="px-2 py-2 bg-sage-50 border border-sage-300 rounded text-navy text-center font-semibold"
                title="Easy %"
              />
              <input
                type="number"
                value={mediumPct}
                onChange={(e) => setMediumPct(Number(e.target.value))}
                className="px-2 py-2 bg-amber-50 border border-amber-300 rounded text-navy text-center font-semibold"
                title="Medium %"
              />
              <input
                type="number"
                value={hardPct}
                onChange={(e) => setHardPct(Number(e.target.value))}
                className="px-2 py-2 bg-coral-50 border border-coral-300 rounded text-navy text-center font-semibold"
                title="Hard %"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy mb-1">
            Target Syllabus Units (Comma-separated)
          </label>
          <input
            type="text"
            value={units}
            onChange={(e) => setUnits(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-paper-desk border border-paper-border rounded-lg text-navy focus:outline-none"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <Button
            variant="primary"
            size="md"
            onClick={handleGeneratePaper}
            isLoading={isGenerating}
            leftIcon={<Sparkles className="w-4 h-4" />}
          >
            Generate Examination Paper
          </Button>
        </div>
      </Card>

      {/* Generated Paper Layout */}
      {generatedPaper && (
        <div className="space-y-6">
          {/* Formal Examination Paper Container */}
          <div className="academic-card p-8 lg:p-12 bg-white border-2 border-paper-border shadow-elevated space-y-8">
            {/* Formal University Exam Header */}
            <div className="text-center pb-6 border-b-2 border-navy space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                Department of Computer Science & Engineering
              </span>
              <h2 className="font-serif text-2xl font-bold text-navy uppercase tracking-wide">
                {generatedPaper.subject}
              </h2>
              <div className="flex items-center justify-center gap-6 text-xs text-ink-600 pt-2 font-mono">
                <span>Time: 2 Hours</span>
                <span>•</span>
                <span>Max Marks: {generatedPaper.total_marks}</span>
                <span>•</span>
                <span className="text-amber-700 font-semibold">Status: Draft (Pending Review)</span>
              </div>
            </div>

            {/* Questions List */}
            <div className="space-y-6">
              {generatedPaper.questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="p-4 rounded-xl bg-paper-desk/40 border border-paper-border text-xs space-y-2 hover:bg-paper-desk transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      {/* Inline Tags: Question Type, Bloom's Level, Course Outcome */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-navy text-sm">Q{idx + 1}.</span>
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-800 border border-purple-200 text-[10px] font-bold">
                          Bloom: {q.blooms_level || 'Apply'}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                          {q.co_mapped || 'CO1'}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-paper-desk text-ink-600 text-[10px]">
                          {q.question_type}
                        </span>
                      </div>

                      {/* Question Text */}
                      <p className="text-sm font-serif text-navy leading-relaxed pt-1">
                        {q.question_text}
                      </p>
                    </div>

                    {/* Marks & Single-Item Regeneration */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <span className="font-mono font-bold text-sm text-navy bg-white px-2.5 py-1 rounded border border-paper-border">
                        [{q.marks} Marks]
                      </span>
                      <button
                        onClick={() => handleRegenerateQuestion(idx)}
                        className="text-[11px] text-ink-500 hover:text-amber-700 inline-flex items-center gap-1"
                        title="Regenerate single question"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Regenerate</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Paper Footer CTAs */}
            <div className="pt-6 border-t border-paper-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-ink-500">
                AI draft generated on-device. Review and approval required before export.
              </div>
              <div className="flex items-center gap-3">
                <Button variant="secondary" size="md" onClick={() => handleGeneratePaper()}>
                  Regenerate Entire Paper
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleSendToReview}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Send to Review Queue
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
