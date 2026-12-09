import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  RotateCcw,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Clock,
  BookOpen,
} from 'lucide-react';
import { gapsApi } from '../../api/client';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { KnowledgeRadar } from '../../components/widgets/KnowledgeRadar';
import { TopicPerformance } from '../../types';

interface GapItem extends TopicPerformance {
  missedQuestions: number;
  repeatedQueries: number;
  trend: number[]; // e.g. [20, 35, 45, 58]
  reason: string;
}

export const KnowledgeGapsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [topicGaps, setTopicGaps] = useState<GapItem[]>([
    {
      topic: 'AVL Rotations & Double Rotations',
      percentage: 38,
      status: 'Very Weak',
      missedQuestions: 3,
      repeatedQueries: 2,
      trend: [20, 25, 32, 38],
      reason: '3 missed quiz questions, 2 repeated doubt queries on Left-Right conditions',
    },
    {
      topic: 'Graph Shortest Paths & Dijkstra Proofs',
      percentage: 45,
      status: 'Weak',
      missedQuestions: 2,
      repeatedQueries: 1,
      trend: [30, 35, 40, 45],
      reason: 'Negative edge cycle lemma missed during practice test',
    },
    {
      topic: 'Dynamic Programming Recurrences',
      percentage: 62,
      status: 'Good',
      missedQuestions: 1,
      repeatedQueries: 0,
      trend: [40, 50, 55, 62],
      reason: 'Memoization table sizing correct; space optimization needed',
    },
    {
      topic: 'Binary Search Tree Traversals',
      percentage: 82,
      status: 'Strong',
      missedQuestions: 0,
      repeatedQueries: 0,
      trend: [65, 70, 75, 82],
      reason: 'Inorder, preorder and postorder consistently answered accurately',
    },
    {
      topic: 'Hash Tables & Collision Resolution',
      percentage: 88,
      status: 'Strong',
      missedQuestions: 0,
      repeatedQueries: 0,
      trend: [70, 78, 84, 88],
      reason: 'Linear probing and quadratic probing mastered',
    },
  ]);

  const handlePractice = (topic: string) => {
    navigate(`/quiz?topic=${encodeURIComponent(topic)}`);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-coral-700">Diagnostic Mastery</span>
            <Badge variant="coral" size="sm" dot>Active Analysis</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Knowledge Gap Analysis & Syllabus Mastery
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Aggregated diagnostics from your quiz answers and repeated doubt-solver queries.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => handlePractice(topicGaps[0].topic)}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Practice Top Weakness
        </Button>
      </div>

      {/* Radar Map & Mastery Summary Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: SVG Radar Visualization */}
        <div className="lg:col-span-6 space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-paper-border">
              <h3 className="font-serif text-base font-bold text-navy">
                Syllabus Topic Radar Map
              </h3>
              <span className="text-xs text-ink-400">CS301 Active Syllabus</span>
            </div>

            <div className="py-4">
              <KnowledgeRadar topics={topicGaps} />
            </div>

            <p className="text-xs text-ink-500 text-center mt-2 leading-relaxed">
              Points extending outward represent higher mastery. Topics inside the inner circle are flagged as immediate practice gaps.
            </p>
          </Card>
        </div>

        {/* Right: Topic Mastery Breakdown Cards */}
        <div className="lg:col-span-6 space-y-4">
          <Card className="p-6">
            <h3 className="font-serif text-base font-bold text-navy mb-4">
              Mastery Snapshot
            </h3>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="p-3.5 rounded-xl bg-coral-50 border border-coral-200">
                <span className="text-2xl font-serif font-bold text-coral-700">
                  {topicGaps.filter((t) => t.status === 'Weak' || t.status === 'Very Weak').length}
                </span>
                <p className="text-xs font-semibold text-coral-900 mt-0.5">Weak Topics Flagged</p>
                <p className="text-[10px] text-coral-600 mt-0.5">&lt;60% recall accuracy</p>
              </div>

              <div className="p-3.5 rounded-xl bg-sage-50 border border-sage-200">
                <span className="text-2xl font-serif font-bold text-sage-800">
                  {topicGaps.filter((t) => t.status === 'Strong' || t.status === 'Good').length}
                </span>
                <p className="text-xs font-semibold text-sage-900 mt-0.5">Strong Topics</p>
                <p className="text-[10px] text-sage-600 mt-0.5">&ge;60% recall accuracy</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-paper-desk border border-paper-border text-xs space-y-2">
              <div className="flex items-center gap-2 text-navy font-semibold">
                <TrendingUp className="w-4 h-4 text-amber-600" />
                <span>Overall Syllabus Progress: 63%</span>
              </div>
              <p className="text-ink-600 leading-relaxed">
                Your performance in Tree Structures has improved +18% over the past 3 quiz attempts. Focusing on AVL rotations will push your mastery into the Good category.
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Ranked Weakness List with Trend Lines */}
      <Card className="p-6">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-paper-border">
          <div>
            <h3 className="font-serif text-lg font-bold text-navy">
              Ranked Topic Diagnostic Details
            </h3>
            <p className="text-xs text-ink-500">Sorted with weakest areas prioritized for active review</p>
          </div>
          <Badge variant="neutral" size="sm">5 Topics Evaluated</Badge>
        </div>

        <div className="space-y-4">
          {topicGaps.map((item, idx) => {
            const isWeak = item.status === 'Weak' || item.status === 'Very Weak';
            return (
              <div
                key={idx}
                className={`p-4 rounded-xl border transition-all ${
                  isWeak
                    ? 'border-coral-200 bg-coral-50/30'
                    : 'border-paper-border bg-white'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-serif font-bold text-sm text-navy">
                        #{idx + 1}. {item.topic}
                      </span>
                      <Badge
                        variant={item.status === 'Very Weak' || item.status === 'Weak' ? 'coral' : 'sage'}
                        size="sm"
                      >
                        {item.status} ({item.percentage}%)
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-600">
                      <strong>Diagnostic:</strong> {item.reason}
                    </p>
                  </div>

                  {/* Trend sparkline & Practice Button */}
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right">
                      <span className="text-[10px] text-ink-400 block uppercase font-bold">Trend (Past 4 Sessions)</span>
                      <div className="flex items-end gap-1 h-5 mt-1 justify-end">
                        {item.trend.map((val, i) => (
                          <div
                            key={i}
                            className={`w-2.5 rounded-sm ${isWeak ? 'bg-coral-400' : 'bg-sage-400'}`}
                            style={{ height: `${(val / 100) * 20}px` }}
                            title={`Session ${i + 1}: ${val}%`}
                          />
                        ))}
                      </div>
                    </div>

                    <Button
                      variant={isWeak ? 'coral' : 'secondary'}
                      size="sm"
                      onClick={() => handlePractice(item.topic)}
                    >
                      Practice Topic
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
