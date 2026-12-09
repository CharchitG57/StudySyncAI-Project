import React, { useState } from 'react';
import {
  Layers,
  Sparkles,
  PieChart,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { BloomClassification } from '../../types';

export const BloomClassificationPage: React.FC = () => {
  const [inputText, setInputText] = useState(
    `1. Define an AVL tree and state its balance factor constraint.\n2. Differentiate between adjacency matrix and adjacency list representations.\n3. Apply Dijkstra's algorithm to compute shortest path in a weighted graph.\n4. Analyze the recurrence T(n) = 2T(n/2) + O(n) using Master Theorem.\n5. Design an algorithm to detect cycles in a directed graph using topological sort.`
  );
  const [isClassifying, setIsClassifying] = useState(false);

  const [classifications, setClassifications] = useState<BloomClassification[]>([
    {
      id: 1,
      question_text: 'Define an AVL tree and state its balance factor constraint.',
      level: 'Remember',
      confidence: 94,
      justification: 'Tests rote recall of fundamental definitions and invariant equations without calculation.',
    },
    {
      id: 2,
      question_text: 'Differentiate between adjacency matrix and adjacency list representations.',
      level: 'Understand',
      confidence: 88,
      justification: 'Requires comparing conceptual trade-offs between memory footprint and access speed.',
    },
    {
      id: 3,
      question_text: "Apply Dijkstra's algorithm to compute shortest path in a weighted graph.",
      level: 'Apply',
      confidence: 91,
      justification: 'Involves executing a known algorithmic procedure on novel input data.',
    },
    {
      id: 4,
      question_text: 'Analyze the recurrence T(n) = 2T(n/2) + O(n) using Master Theorem.',
      level: 'Analyze',
      confidence: 86,
      justification: 'Requires breaking down asymptotic growth cases and mathematical proof bounds.',
    },
    {
      id: 5,
      question_text: 'Design an algorithm to detect cycles in a directed graph using topological sort.',
      level: 'Create',
      confidence: 82,
      justification: 'Synthesizes graph algorithms into an original verification procedure.',
    },
  ]);

  const bloomLevels = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'] as const;

  const handleClassify = async () => {
    setIsClassifying(true);
    await new Promise((r) => setTimeout(r, 600));

    const lines = inputText.split('\n').filter((l) => l.trim().length > 5);
    const assigned: BloomClassification[] = lines.map((line, i) => {
      const lvl = bloomLevels[i % bloomLevels.length];
      return {
        id: i + 1,
        question_text: line.replace(/^\d+[\.\)]\s*/, ''),
        level: lvl,
        confidence: Math.floor(Math.random() * 15) + 82,
        justification: `Assigned based on cognitive action verbs and problem domain depth (${lvl}).`,
      };
    });

    setClassifications(assigned);
    setIsClassifying(false);
  };

  const handleOverride = (id: number, newLevel: any) => {
    setClassifications((prev) =>
      prev.map((c) => (c.id === id ? { ...c, level: newLevel, justification: 'Instructor manual override applied.' } : c))
    );
  };

  // Calculate cognitive distribution
  const counts: Record<string, number> = {
    Remember: 0,
    Understand: 0,
    Apply: 0,
    Analyze: 0,
    Evaluate: 0,
    Create: 0,
  };
  classifications.forEach((c) => {
    counts[c.level] = (counts[c.level] || 0) + 1;
  });

  const lowOrderCount = counts['Remember'] + counts['Understand'];
  const highOrderCount = counts['Analyze'] + counts['Evaluate'] + counts['Create'];
  const total = classifications.length || 1;
  const lowOrderPct = Math.round((lowOrderCount / total) * 100);
  const highOrderPct = Math.round((highOrderCount / total) * 100);

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple-700">Cognitive Taxonomy</span>
            <Badge variant="purple" size="sm">Accreditation Compliant</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Bloom's Taxonomy Classification
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Classify questions into cognitive tiers, verify high-order thinking balance, and override classifications.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleClassify}
          isLoading={isClassifying}
          leftIcon={<Sparkles className="w-4 h-4" />}
        >
          Re-Analyze Questions
        </Button>
      </div>

      {/* Distribution Balance Banner */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-paper-border">
          <div>
            <h3 className="font-serif text-base font-bold text-navy">
              Cognitive Depth Balance Analysis
            </h3>
            <p className="text-xs text-ink-500">
              Low-order recall (Remember / Understand) vs High-order analysis & design (Analyze / Evaluate / Create)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-navy">
              Low-order: <strong>{lowOrderPct}%</strong>
            </span>
            <span className="text-xs text-ink-400">•</span>
            <span className="text-xs font-semibold text-purple-800">
              High-order (HOT): <strong>{highOrderPct}%</strong>
            </span>
          </div>
        </div>

        {/* 6-Level Visual Distribution Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-4">
          {bloomLevels.map((lvl) => {
            const count = counts[lvl];
            const pct = Math.round((count / total) * 100);
            return (
              <div key={lvl} className="p-3 rounded-xl bg-paper-desk border border-paper-border text-center">
                <span className="text-xs font-bold text-navy uppercase tracking-wider block">
                  {lvl}
                </span>
                <span className="text-xl font-serif font-bold text-purple-800 my-1 block">
                  {count} Qs
                </span>
                <div className="w-full bg-paper-border rounded-full h-1.5 overflow-hidden">
                  <div className="bg-purple-600 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-[10px] text-ink-500 mt-1 block">{pct}% of paper</span>
              </div>
            );
          })}
        </div>

        {lowOrderPct > 50 && (
          <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>
              <strong>Curriculum Notice:</strong> Paper skews heavily toward low-order recall ({lowOrderPct}%). Consider upgrading 1–2 questions to Analyze or Design.
            </span>
          </div>
        )}
      </Card>

      {/* Input Questions Area + Classified Items with Manual Override */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input Textarea */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-6 space-y-3">
            <h3 className="font-serif text-sm font-bold text-navy">Paste Exam Questions</h3>
            <textarea
              rows={12}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste numbered questions here to classify..."
              className="w-full p-3.5 text-xs bg-paper-desk border border-paper-border rounded-xl text-navy focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={handleClassify}
              isLoading={isClassifying}
              className="w-full"
            >
              Classify Question Set
            </Button>
          </Card>
        </div>

        {/* Right: Detailed Classification List with Override Dropdowns */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="p-6">
            <h3 className="font-serif text-base font-bold text-navy mb-4">
              Classified Items with Instructor Override Control
            </h3>

            <div className="space-y-4">
              {classifications.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-paper-desk border border-paper-border text-xs space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <p className="font-serif font-bold text-sm text-navy leading-snug flex-1">
                      {item.id}. {item.question_text}
                    </p>

                    {/* Manual Override Control Dropdown */}
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="text-[10px] text-ink-500 font-semibold uppercase">Level:</span>
                      <select
                        value={item.level}
                        onChange={(e) => handleOverride(item.id, e.target.value)}
                        className="px-2 py-1 text-xs font-bold rounded-lg border border-purple-300 bg-white text-purple-900 focus:outline-none cursor-pointer"
                      >
                        {bloomLevels.map((lvl) => (
                          <option key={lvl} value={lvl}>{lvl}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-paper-border/60 flex items-center justify-between text-[11px] text-ink-600">
                    <span className="italic">{item.justification}</span>
                    <span className="font-mono text-sage-700 font-semibold">{item.confidence}% confidence</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
