import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Network,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Download,
  ArrowRight,
  ShieldCheck,
  FileCheck2,
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { CourseOutcome } from '../../types';

export const CoMappingPage: React.FC = () => {
  const navigate = useNavigate();

  const [courseOutcomes, setCourseOutcomes] = useState<CourseOutcome[]>([
    { code: 'CO1', title: 'Data Structures Invariants', description: 'Analyze asymptotic complexity and balance criteria for hierarchical structures.', targetAttainment: 75 },
    { code: 'CO2', title: 'Graph Traversal & Shortest Paths', description: 'Apply BFS, DFS, and Dijkstra algorithms on weighted and unweighted networks.', targetAttainment: 80 },
    { code: 'CO3', title: 'Optimization & Dynamic Programming', description: 'Formulate recurrences, memoization tables, and space-optimal state machines.', targetAttainment: 70 },
    { code: 'CO4', title: 'Self-Balancing Tree Implementation', description: 'Construct AVL rotations and Red-Black invariants to eliminate degenerate worst-cases.', targetAttainment: 65 },
    { code: 'CO5', title: 'Topological Ordering & Directed Acyclic Graphs', description: 'Design cycle-detection algorithms and dependency scheduling workflows.', targetAttainment: 75 },
  ]);

  // Questions to map
  const [questions, setQuestions] = useState([
    { id: 'Q1', text: 'Define balanced binary search tree & AVL height balance condition.', marks: 5 },
    { id: 'Q2', text: 'Compare adjacency matrix vs adjacency list edge lookup and space bounds.', marks: 5 },
    { id: 'Q3', text: 'Trace Dijkstra algorithm step-by-step from source vertex S on weighted graph.', marks: 10 },
    { id: 'Q4', text: 'Solve recurrence T(n) = 2T(n/2) + O(n) and explain dynamic memory footprint.', marks: 10 },
    { id: 'Q5', text: 'Design Kahn’s topological sort algorithm to detect cycle presence in a DAG.', marks: 20 },
  ]);

  // Matrix mappings: matrix[qId][coCode] = 'high' | 'medium' | 'low' | null
  const [matrix, setMatrix] = useState<Record<string, Record<string, 'high' | 'medium' | 'low' | null>>>({
    Q1: { CO1: 'high', CO2: null, CO3: null, CO4: 'high', CO5: null },
    Q2: { CO1: 'medium', CO2: 'high', CO3: null, CO4: null, CO5: null },
    Q3: { CO1: null, CO2: 'high', CO3: 'medium', CO4: null, CO5: null },
    Q4: { CO1: null, CO2: null, CO3: 'high', CO4: null, CO5: null },
    Q5: { CO1: null, CO2: 'medium', CO3: null, CO4: null, CO5: 'high' },
  });

  const toggleCell = (qId: string, coCode: string) => {
    const current = matrix[qId]?.[coCode];
    let nextVal: 'high' | 'medium' | 'low' | null = null;
    if (!current) nextVal = 'high';
    else if (current === 'high') nextVal = 'medium';
    else if (current === 'medium') nextVal = 'low';
    else nextVal = null;

    setMatrix((prev) => ({
      ...prev,
      [qId]: {
        ...(prev[qId] || {}),
        [coCode]: nextVal,
      },
    }));
  };

  // Calculate CO coverage metrics
  const coMappedCounts: Record<string, number> = {};
  courseOutcomes.forEach((co) => {
    coMappedCounts[co.code] = Object.values(matrix).filter((row) => !!row[co.code]).length;
  });

  const gaps = courseOutcomes.filter((co) => (coMappedCounts[co.code] || 0) === 0);

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">Curriculum Alignment</span>
            <Badge variant="navy" size="sm">Accreditation Ready</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Course Outcome (CO) Mapping Matrix
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Map examination questions to predefined Course Outcomes and identify curriculum coverage gaps.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/review')}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Review & Export Matrix
          </Button>
        </div>
      </div>

      {/* Coverage Status Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <span className="text-xs font-semibold text-ink-500">Defined Outcomes</span>
          <p className="text-2xl font-serif font-bold text-navy mt-1">
            {courseOutcomes.length} COs
          </p>
          <span className="text-[11px] text-sage-700 font-medium">CS301 Accreditation Set</span>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold text-ink-500">Mapped Questions</span>
          <p className="text-2xl font-serif font-bold text-navy mt-1">
            {questions.length} Questions
          </p>
          <span className="text-[11px] text-ink-500">50 Total Marks Assigned</span>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold text-ink-500">Curriculum Gaps</span>
          <p className="text-2xl font-serif font-bold text-coral-700 mt-1">
            {gaps.length === 0 ? '0 Gaps' : `${gaps.length} Unassessed`}
          </p>
          <span className="text-[11px] text-ink-500">
            {gaps.length === 0 ? 'Full outcome coverage attained' : 'Requires additional assessment'}
          </span>
        </Card>
      </div>

      {/* Interactive Outcome Mapping Matrix Table */}
      <Card className="p-6">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-paper-border">
          <div>
            <h3 className="font-serif text-base font-bold text-navy">
              Question-to-CO Attainment Matrix
            </h3>
            <p className="text-xs text-ink-500">Click any cell to toggle correlation: High (3) &rarr; Medium (2) &rarr; Low (1) &rarr; None</p>
          </div>
          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-sage-500 text-white flex items-center justify-center text-[9px] font-bold">3</span> High
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-500 text-navy flex items-center justify-center text-[9px] font-bold">2</span> Med
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-paper-border text-ink-600 flex items-center justify-center text-[9px] font-bold">1</span> Low
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-paper-border text-ink-500 uppercase text-[10px] tracking-wider bg-paper-desk/50">
                <th className="p-3 w-16">Q#</th>
                <th className="p-3">Question Excerpt</th>
                <th className="p-3 text-center w-16">Marks</th>
                {courseOutcomes.map((co) => (
                  <th key={co.code} className="p-3 text-center w-20" title={co.title}>
                    <span className="font-bold text-navy">{co.code}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-border/60">
              {questions.map((q) => (
                <tr key={q.id} className="hover:bg-paper-desk/30 transition-colors">
                  <td className="p-3 font-bold text-navy">{q.id}</td>
                  <td className="p-3 text-ink-700 font-serif max-w-sm truncate">{q.text}</td>
                  <td className="p-3 text-center font-mono font-bold text-navy">{q.marks}</td>
                  {courseOutcomes.map((co) => {
                    const val = matrix[q.id]?.[co.code];
                    return (
                      <td
                        key={co.code}
                        onClick={() => toggleCell(q.id, co.code)}
                        className="p-3 text-center cursor-pointer select-none"
                      >
                        {val === 'high' ? (
                          <span className="inline-block w-7 h-7 rounded-lg bg-sage-500 text-white font-bold leading-7 text-xs shadow-sm">
                            3
                          </span>
                        ) : val === 'medium' ? (
                          <span className="inline-block w-7 h-7 rounded-lg bg-amber-400 text-navy font-bold leading-7 text-xs">
                            2
                          </span>
                        ) : val === 'low' ? (
                          <span className="inline-block w-7 h-7 rounded-lg bg-paper-border text-ink-600 font-bold leading-7 text-xs">
                            1
                          </span>
                        ) : (
                          <span className="inline-block w-7 h-7 rounded-lg hover:bg-paper-desk text-ink-300 leading-7">
                            -
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-paper-border font-bold text-navy bg-paper-desk/50">
                <td colSpan={3} className="p-3 text-right text-xs uppercase tracking-wider">
                  Questions Mapped Per Outcome:
                </td>
                {courseOutcomes.map((co) => {
                  const count = coMappedCounts[co.code] || 0;
                  return (
                    <td
                      key={co.code}
                      className={`p-3 text-center font-mono ${
                        count === 0 ? 'text-coral-600 bg-coral-50' : 'text-sage-800'
                      }`}
                    >
                      {count} Qs
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      {/* Course Outcome Definitions Panel */}
      <Card className="p-6">
        <h3 className="font-serif text-base font-bold text-navy mb-4">
          Defined Course Learning Outcomes (CS301)
        </h3>
        <div className="space-y-3">
          {courseOutcomes.map((co) => (
            <div key={co.code} className="p-3.5 rounded-xl bg-paper-desk border border-paper-border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-navy">{co.code}:</span>
                  <span className="font-semibold text-ink-700">{co.title}</span>
                </div>
                <p className="text-[11px] text-ink-500">{co.description}</p>
              </div>
              <Badge variant="sage" size="sm">Target: {co.targetAttainment}%</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
