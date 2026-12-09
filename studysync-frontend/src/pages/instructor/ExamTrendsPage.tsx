import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  UploadCloud,
  FileText,
  Layers,
  ArrowRight,
  PieChart,
  Calendar,
  AlertCircle,
  FileCheck2,
  Sparkles,
} from 'lucide-react';
import { examTrendsApi } from '../../api/client';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { TrendChart } from '../../components/widgets/TrendChart';
import { ExamTrendTopic } from '../../types';

export const ExamTrendsPage: React.FC = () => {
  const navigate = useNavigate();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedYears, setSelectedYears] = useState(['2022', '2023', '2024', '2025']);

  const [frequentTopics, setFrequentTopics] = useState<ExamTrendTopic[]>([
    { topic: 'Binary Search Tree Rotations (AVL / Red-Black)', appeared_in: 4, frequency_score: 95, last_appeared_year: '2025' },
    { topic: 'Dijkstra & Single-Source Shortest Paths', appeared_in: 4, frequency_score: 90, last_appeared_year: '2025' },
    { topic: 'Dynamic Programming & Memoization Bounds', appeared_in: 3, frequency_score: 75, last_appeared_year: '2024' },
    { topic: 'Topological Sort & Cycle Detection', appeared_in: 3, frequency_score: 70, last_appeared_year: '2024' },
    { topic: 'Hash Table Collision Probing', appeared_in: 2, frequency_score: 50, last_appeared_year: '2023' },
    { topic: 'Minimum Spanning Trees (Kruskal vs Prim)', appeared_in: 2, frequency_score: 45, last_appeared_year: '2023' },
  ]);

  const [repeatedQuestions, setRepeatedQuestions] = useState([
    {
      text: 'Explain AVL tree balance factor restoration with Left-Right double rotation example.',
      repetition: 'Appeared in Midterm 2023 and End-term 2025 (identical wording)',
      weight: '10 Marks',
    },
    {
      text: 'Prove that Dijkstra algorithm cannot guarantee shortest path in graphs with negative edge weights.',
      repetition: 'Appeared in 2022 and 2024 with slight phrasing variation',
      weight: '5 Marks',
    },
  ]);

  const handleUploadPastPapers = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsAnalyzing(true);
    try {
      const files = Array.from(e.target.files);
      const res = await examTrendsApi.analyze(files);
      if (res.frequent_topics && res.frequent_topics.length > 0) {
        setFrequentTopics(res.frequent_topics);
      }
    } catch {
      // Local demo data retained
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateInformedPaper = () => {
    const topTopics = frequentTopics.slice(0, 3).map((t) => t.topic).join(',');
    navigate(`/question-paper?fromTrends=true&topics=${encodeURIComponent(topTopics)}`);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">Curriculum Intelligence</span>
            <Badge variant="amber" size="sm">Past 4 Years Analyzed</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Exam Trend & Question Pattern Analyzer
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Examine topic recurrence, question weightage drift, and repeated questions across historical past papers.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleGenerateInformedPaper}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Generate Paper From Trends
        </Button>
      </div>

      {/* Upload Past Exam Papers Strip */}
      <Card className="p-6 bg-paper-desk border-dashed border-2 border-paper-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-navy flex items-center justify-center font-bold">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-sm text-navy">Upload Additional Past Papers</h4>
            <p className="text-xs text-ink-500">Add PDF or DOCX question papers from 2020–2025 to re-run frequency extraction.</p>
          </div>
        </div>

        <label className="cursor-pointer flex-shrink-0">
          <input
            type="file"
            multiple
            accept=".pdf,.docx,.txt"
            onChange={handleUploadPastPapers}
            className="hidden"
          />
          <span className="inline-flex items-center gap-2 px-4 py-2 bg-navy text-paper text-xs font-semibold rounded-lg hover:bg-navy-light transition-colors">
            {isAnalyzing ? 'Extracting Patterns...' : 'Select Past Papers'}
          </span>
        </label>
      </Card>

      {/* Main Grid: Frequency Visualizer + Distribution Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Topic Frequency Chart */}
        <div className="lg:col-span-7">
          <Card className="p-6">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-paper-border">
              <div>
                <h3 className="font-serif text-base font-bold text-navy">
                  High-Frequency Tested Topics
                </h3>
                <p className="text-xs text-ink-500">Number of past papers featuring each syllabus concept</p>
              </div>
              <Badge variant="sage" size="sm">4 Papers Analyzed</Badge>
            </div>

            <div className="py-2">
              <TrendChart topics={frequentTopics} />
            </div>

            <div className="mt-4 pt-3 border-t border-paper-border text-xs text-ink-500 flex items-center justify-between">
              <span>Top weightage: Tree Rotations (35% avg exam marks)</span>
              <span className="text-amber-700 font-semibold cursor-pointer hover:underline" onClick={handleGenerateInformedPaper}>
                Apply to new paper &rarr;
              </span>
            </div>
          </Card>
        </div>

        {/* Right: Question Type & Difficulty Breakdown */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-6 space-y-5">
            <h3 className="font-serif text-base font-bold text-navy pb-2 border-b border-paper-border">
              Historical Paper Structure
            </h3>

            {/* Difficulty Balance */}
            <div>
              <span className="text-xs font-semibold text-navy uppercase text-[10px] tracking-wider block mb-2">
                Average Difficulty Distribution
              </span>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-lg bg-sage-50 border border-sage-200">
                  <span className="font-bold text-sage-800 text-sm">30%</span>
                  <p className="text-[10px] text-ink-500 mt-0.5">Easy</p>
                </div>
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                  <span className="font-bold text-amber-800 text-sm">50%</span>
                  <p className="text-[10px] text-ink-500 mt-0.5">Medium</p>
                </div>
                <div className="p-2.5 rounded-lg bg-coral-50 border border-coral-200">
                  <span className="font-bold text-coral-800 text-sm">20%</span>
                  <p className="text-[10px] text-ink-500 mt-0.5">Hard</p>
                </div>
              </div>
            </div>

            {/* Question Formats */}
            <div>
              <span className="text-xs font-semibold text-navy uppercase text-[10px] tracking-wider block mb-2">
                Question Type Balance
              </span>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-ink-600">Section A (2-Mark Definitions)</span>
                  <span className="font-bold text-navy">20 Marks (10 Qs)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-600">Section B (5-Mark Short Proofs)</span>
                  <span className="font-bold text-navy">20 Marks (4 Qs)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-600">Section C (10-Mark Algorithms)</span>
                  <span className="font-bold text-navy">30 Marks (3 Qs)</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Repeated Question Detection Table */}
      <Card className="p-6">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-paper-border">
          <div>
            <h3 className="font-serif text-base font-bold text-navy">
              Detected Repeated Questions & Drift
            </h3>
            <p className="text-xs text-ink-500">Questions appearing repeatedly across consecutive academic years</p>
          </div>
          <Badge variant="coral" size="sm">2 Repeated Items</Badge>
        </div>

        <div className="space-y-3">
          {repeatedQuestions.map((q, i) => (
            <div key={i} className="p-4 rounded-xl bg-paper-desk border border-paper-border text-xs space-y-1.5">
              <div className="flex items-start justify-between gap-3">
                <span className="font-serif font-bold text-navy text-sm">{q.text}</span>
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                  {q.weight}
                </span>
              </div>
              <p className="text-coral-700 font-medium text-[11px] flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                {q.repetition}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
