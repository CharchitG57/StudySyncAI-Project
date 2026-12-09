import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  FileEdit,
  Download,
  Printer,
  Edit3,
  XCircle,
  Clock,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Camera,
  UserCheck,
  UserX,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { proctorApi } from '../../api/client';
import { FlaggedAttempt } from '../../types';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';


interface ReviewItem {
  id: string;
  type: 'Question Paper' | 'CO Mapping Report' | "Bloom's Batch";
  title: string;
  subject: string;
  originalText: string;
  revisedText: string;
  status: 'Needs review' | 'Changes requested' | 'Approved';
  date: string;
  comments?: string;
  approvedBy?: string;
  approvedDate?: string;
}

export const ReviewExportPage: React.FC = () => {
  const { user } = useAuth();
  const { addToast } = useApp();

  const [queue, setQueue] = useState<ReviewItem[]>([
    {
      id: 'rev_1',
      type: 'Question Paper',
      title: 'CS301 Midterm Examination Paper (50 Marks)',
      subject: 'Data Structures',
      originalText: `Section A (10 Marks)
1. Define a binary search tree. State the balance condition of an AVL tree. [5M]
2. Differentiate between adjacency matrix and adjacency list representations. [5M]

Section B (20 Marks)
3. Apply Dijkstra's algorithm to find shortest path from vertex S in a directed graph. [10M]
4. Solve recurrence T(n) = 2T(n/2) + O(n) using Master Theorem. [10M]

Section C (20 Marks)
5. Design an algorithm to detect cycles in a directed graph using topological sort. [20M]`,
      revisedText: `Section A (10 Marks)
1. Define a binary search tree. State the balance condition of an AVL tree with a Left-Right rotation diagram. [5M]
2. Differentiate between adjacency matrix and adjacency list representations with respect to asymptotic space. [5M]

Section B (20 Marks)
3. Apply Dijkstra's algorithm to find shortest path from vertex S in a directed graph with non-negative edge weights. [10M]
4. Solve recurrence T(n) = 2T(n/2) + O(n) using Master Theorem and state recursion depth limits. [10M]

Section C (20 Marks)
5. Design an algorithm to detect cycles in a directed graph using Kahn's topological sort and prove termination. [20M]`,
      status: 'Needs review',
      date: 'Today, 10:15 AM',
    },
    {
      id: 'rev_2',
      type: 'CO Mapping Report',
      title: 'CS301 Spring Outcome Attainment Matrix',
      subject: 'Data Structures',
      originalText: 'CO1: 92% covered, CO2: 85% covered, CO3: 60% covered, CO4: 35% covered, CO5: 75% covered.',
      revisedText: 'CO1: 92% covered, CO2: 85% covered, CO3: 80% covered (adjusted for homework 3), CO4: 65% covered (added tree rotation questions), CO5: 75% covered.',
      status: 'Approved',
      date: 'Yesterday, 3:45 PM',
      approvedBy: 'Dr. Priya Raman',
      approvedDate: 'Mar 15, 2026',
    },
  ]);

  const [selectedItem, setSelectedItem] = useState<ReviewItem>(queue[0]);
  const [commentInput, setCommentInput] = useState('');
  const [isEditingDraft, setIsEditingDraft] = useState(false);

  // Proctoring Review State
  const [activeTab, setActiveTab] = useState<'content' | 'proctoring'>('content');
  const [flaggedAttempts, setFlaggedAttempts] = useState<FlaggedAttempt[]>([]);
  const [selectedFlagged, setSelectedFlagged] = useState<FlaggedAttempt | null>(null);
  const [isLoadingFlags, setIsLoadingFlags] = useState(false);
  const [proctorComment, setProctorComment] = useState('');

  const loadFlaggedAttempts = async () => {
    setIsLoadingFlags(true);
    try {
      const list = await proctorApi.listFlaggedAttempts();
      setFlaggedAttempts(list || []);
      if (list && list.length > 0) {
        setSelectedFlagged(list[0]);
      }
    } catch (err) {
      console.warn('Could not load flagged attempts:', err);
    } finally {
      setIsLoadingFlags(false);
    }
  };

  useEffect(() => {
    loadFlaggedAttempts();
  }, []);

  const handleReviewViolation = async (action: 'UPHOLD' | 'DISMISS') => {
    if (!selectedFlagged) return;
    try {
      await proctorApi.reviewFlaggedAttempt(selectedFlagged.quiz_id, action, proctorComment);
      addToast(
        action === 'UPHOLD' ? 'error' : 'success',
        `Violation ${action === 'UPHOLD' ? 'upheld and attempt invalidated' : 'dismissed and retake permitted'}.`
      );
      setProctorComment('');
      loadFlaggedAttempts();
    } catch (err: any) {
      addToast('error', err.message || 'Failed to submit review action.');
    }
  };

  const handleApprove = () => {
    const instructorName = user?.name || 'Dr. Priya Raman';
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const updated: ReviewItem = {
      ...selectedItem,
      status: 'Approved',
      comments: commentInput || 'Approved after verification of syllabus grounding and difficulty balance.',
      approvedBy: instructorName,
      approvedDate: today,
    };

    setSelectedItem(updated);
    setQueue((prev) => prev.map((item) => (item.id === selectedItem.id ? updated : item)));
    addToast('success', `"${selectedItem.title}" signed off and ready for official export.`);
  };

  const handleRequestChanges = () => {
    const updated: ReviewItem = {
      ...selectedItem,
      status: 'Changes requested',
      comments: commentInput || 'Requested revisions for questions 3 and 5.',
    };
    setSelectedItem(updated);
    setQueue((prev) => prev.map((item) => (item.id === selectedItem.id ? updated : item)));
    addToast('info', 'Revisions requested and logged in audit trail.');
  };

  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>${selectedItem.title}</title>
          <style>
            body { font-family: 'Georgia', serif; padding: 40px; color: #101828; line-height: 1.6; }
            h1 { font-size: 20px; text-transform: uppercase; text-align: center; border-bottom: 2px solid #101828; padding-bottom: 10px; }
            .meta { text-align: center; font-family: monospace; font-size: 12px; margin-bottom: 30px; }
            pre { font-family: inherit; white-space: pre-wrap; font-size: 14px; }
            .stamp { margin-top: 50px; border-top: 1px solid #ccc; padding-top: 15px; font-size: 12px; color: #5C8374; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>${selectedItem.title}</h1>
          <div class="meta">StudySync Academic Examination • Department of Computer Science</div>
          <pre>${selectedItem.revisedText}</pre>
          <div class="stamp">
            APPROVED & SIGNED OFF BY: ${selectedItem.approvedBy || 'Instructor Sign-off'} on ${selectedItem.approvedDate || new Date().toDateString()}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
    addToast('success', 'Generated printable exam version.');
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-sage-700">Governance & Trust</span>
            <Badge variant="sage" size="sm" dot>Mandatory HITL Verification</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Human-in-the-Loop Review & Governance Queue
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Review side-by-side AI exam drafts and inspect flagged proctored exam sessions for identity mismatches.
          </p>
        </div>

        {activeTab === 'content' && selectedItem.status === 'Approved' && (
          <Button
            variant="primary"
            size="sm"
            onClick={handleExportPDF}
            leftIcon={<Printer className="w-4 h-4" />}
          >
            Export Signed Exam PDF
          </Button>
        )}
      </div>

      {/* Primary Category Switcher */}
      <div className="flex items-center gap-3 border-b border-paper-border pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('content')}
          className={`px-4 py-2 font-semibold text-xs rounded-xl transition-all ${
            activeTab === 'content'
              ? 'bg-navy text-white shadow-sm'
              : 'text-ink-600 hover:text-navy hover:bg-paper-desk'
          }`}
        >
          Curriculum & Exam Papers ({queue.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('proctoring');
            loadFlaggedAttempts();
          }}
          className={`px-4 py-2 font-semibold text-xs rounded-xl flex items-center gap-2 transition-all ${
            activeTab === 'proctoring'
              ? 'bg-coral-600 text-white shadow-sm'
              : 'text-ink-600 hover:text-coral-600 hover:bg-coral-50/50'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Flagged Exam Proctoring ({flaggedAttempts.length})</span>
        </button>
      </div>


      {activeTab === 'content' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Queue Listing */}
          <div className="lg:col-span-4 space-y-4">
            <Card className="p-5">
              <h3 className="font-serif text-sm font-bold text-navy mb-3">
                Items Pending Sign-Off ({queue.length})
              </h3>

              <div className="space-y-2.5">
                {queue.map((item) => {
                  const isSelected = selectedItem.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-amber-500 bg-amber-50/50 ring-1 ring-amber-500/20'
                          : 'border-paper-border bg-paper-desk hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-ink-500">
                          {item.type}
                        </span>
                        <Badge
                          variant={item.status === 'Approved' ? 'sage' : item.status === 'Changes requested' ? 'coral' : 'amber'}
                          size="sm"
                        >
                          {item.status}
                        </Badge>
                      </div>
                      <h4 className="font-serif font-bold text-xs text-navy leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-ink-500 mt-0.5">{item.date}</p>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Right: Side-by-Side Diff & Approval Workbench */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-paper-border">
                <div>
                  <span className="text-[10px] font-bold uppercase text-amber-800 tracking-wider">
                    {selectedItem.type}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-navy leading-snug">
                    {selectedItem.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditingDraft(!isEditingDraft)}
                    leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                  >
                    {isEditingDraft ? 'Preview Diff' : 'Edit Revision'}
                  </Button>
                </div>
              </div>

              {/* Side-by-Side Comparison Panes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Left Pane: Original AI Draft */}
                <div className="p-4 rounded-xl bg-paper-desk border border-paper-border space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-ink-400 block">
                    Original AI-Generated Suggestion
                  </span>
                  <pre className="font-sans whitespace-pre-wrap text-ink-700 leading-relaxed max-h-96 overflow-y-auto">
                    {selectedItem.originalText}
                  </pre>
                </div>

                {/* Right Pane: Instructor Revisions Pane */}
                <div className="p-4 rounded-xl bg-white border-2 border-amber-200 shadow-subtle space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                      Instructor Revised Final Version
                    </span>
                    <span className="text-[10px] text-sage-700 font-semibold">Active Draft</span>
                  </div>

                  {isEditingDraft ? (
                    <textarea
                      rows={15}
                      value={selectedItem.revisedText}
                      onChange={(e) => {
                        const updated = { ...selectedItem, revisedText: e.target.value };
                        setSelectedItem(updated);
                        setQueue((prev) => prev.map((it) => (it.id === selectedItem.id ? updated : it)));
                      }}
                      className="w-full p-2.5 font-sans text-xs bg-paper-desk border border-paper-border rounded-lg text-navy focus:outline-none"
                    />
                  ) : (
                    <pre className="font-sans whitespace-pre-wrap text-navy font-medium leading-relaxed max-h-96 overflow-y-auto">
                      {selectedItem.revisedText}
                    </pre>
                  )}
                </div>
              </div>

              {/* Comments & Audit Trail Input */}
              <div className="mt-6 pt-4 border-t border-paper-border space-y-3">
                <label className="block text-xs font-semibold text-navy">
                  Review Comments & Audit Note <span className="text-ink-400 font-normal">(Recorded for academic compliance)</span>
                </label>
                <textarea
                  rows={2}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Document reasons for changes or notes on difficulty balance..."
                  className="w-full px-3 py-2 text-xs bg-paper-desk border border-paper-border rounded-lg text-navy focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-paper-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {selectedItem.status === 'Approved' ? (
                    <div className="flex items-center gap-2 text-xs text-sage-800 font-bold bg-sage-50 px-3 py-1.5 rounded-lg border border-sage-200">
                      <CheckCircle2 className="w-4 h-4 text-sage-600" />
                      <span>Approved by {selectedItem.approvedBy} on {selectedItem.approvedDate}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-ink-500">
                      Requires official approval before exporting.
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRequestChanges}
                  >
                    Request Changes
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={handleApprove}
                    leftIcon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    Approve with Signature
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        /* Proctoring Flagged Exam Review */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Flagged Attempts List */}
          <div className="lg:col-span-4 space-y-4">
            <Card className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-serif text-sm font-bold text-navy">
                  Flagged Exam Sessions ({flaggedAttempts.length})
                </h3>
                <button
                  onClick={loadFlaggedAttempts}
                  className="text-ink-400 hover:text-navy transition-colors"
                  title="Refresh flags"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFlags ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {flaggedAttempts.length === 0 ? (
                <div className="p-6 text-center text-xs text-ink-500 space-y-2 bg-paper-desk rounded-xl border border-paper-border">
                  <ShieldCheck className="w-8 h-8 text-sage-600 mx-auto" />
                  <p className="font-semibold text-navy">All Clear</p>
                  <p>No active assessment attempts have been flagged for identity violations.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {flaggedAttempts.map((attempt) => {
                    const isSelected = selectedFlagged?.quiz_id === attempt.quiz_id;
                    return (
                      <div
                        key={attempt.quiz_id}
                        onClick={() => setSelectedFlagged(attempt)}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-coral-500 bg-coral-50/40 ring-1 ring-coral-500/20'
                            : 'border-paper-border bg-paper-desk hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono font-bold text-coral-600">
                            QUIZ #{attempt.quiz_id}
                          </span>
                          <Badge variant="coral" size="sm">
                            {attempt.status}
                          </Badge>
                        </div>
                        <h4 className="font-bold text-xs text-navy">{attempt.student_name}</h4>
                        <p className="text-[11px] text-ink-500 truncate">{attempt.document_title}</p>
                        <p className="text-[10px] text-coral-600 mt-1 font-medium">
                          {attempt.consecutive_mismatches} consecutive mismatch checks
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

          {/* Right: Side-by-Side Face Evidence & Adjudication */}
          <div className="lg:col-span-8 space-y-6">
            {selectedFlagged ? (
              <Card className="p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-paper-border">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-coral-600 tracking-wider">
                      Identity Violation Audit
                    </span>
                    <h3 className="font-serif text-lg font-bold text-navy leading-snug">
                      {selectedFlagged.student_name} — {selectedFlagged.document_title}
                    </h3>
                    <p className="text-xs text-ink-500 mt-0.5">
                      Student: {selectedFlagged.student_email} • Flagged at {new Date(selectedFlagged.flagged_at || '').toLocaleTimeString()}
                    </p>
                  </div>
                  <Badge variant="coral" size="md">
                    {selectedFlagged.status}
                  </Badge>
                </div>

                {/* Violation Reason Banner */}
                <div className="p-4 bg-coral-500/10 border border-coral-500/20 rounded-xl flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-coral-600 flex-shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-coral-700 dark:text-coral-400">
                      Reason for Automatic Session Termination:
                    </p>
                    <p className="text-coral-800 dark:text-coral-300 leading-relaxed font-medium">
                      {selectedFlagged.flagged_reason}
                    </p>
                  </div>
                </div>

                {/* Side-by-Side Photographic Evidence */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-navy mb-3">
                    Photographic Audit Evidence (Side-by-Side Verification)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Reference Face */}
                    <div className="bg-paper-desk border border-paper-border rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-sage-800 flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-sage-600" />
                          Registered Reference Face
                        </span>
                        <span className="text-[10px] text-ink-400">Consent Verified</span>
                      </div>
                      <div className="aspect-video bg-black/90 rounded-lg overflow-hidden flex items-center justify-center">
                        {selectedFlagged.reference_snapshot ? (
                          <img
                            src={selectedFlagged.reference_snapshot}
                            alt="Student reference"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center p-4 text-ink-400 text-xs">
                            <Camera className="w-6 h-6 mx-auto mb-1 opacity-50" />
                            Reference snapshot recorded
                          </div>
                        )}
                      </div>
                      <p className="text-[10px] text-ink-500 leading-normal">
                        Captured with student consent at start of assessment window.
                      </p>
                    </div>

                    {/* Violation Frame */}
                    <div className="bg-coral-50/40 border border-coral-200 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-coral-800 flex items-center gap-1.5">
                          <UserX className="w-3.5 h-3.5 text-coral-600" />
                          Flagged Violation Snapshot
                        </span>
                        <span className="text-[10px] text-coral-600 font-semibold">Strike 3/3</span>
                      </div>
                      <div className="aspect-video bg-black/90 rounded-lg overflow-hidden flex items-center justify-center">
                        {selectedFlagged.last_snapshot ? (
                          <img
                            src={selectedFlagged.last_snapshot}
                            alt="Violation frame"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center p-4 text-coral-400 text-xs">
                            <ShieldAlert className="w-6 h-6 mx-auto mb-1 opacity-50" />
                            Mismatch snapshot recorded
                          </div>
                        )}
                      </div>
                      <p className="text-[10px] text-coral-700 leading-normal">
                        Frame detected with low facial similarity or absent student during exam.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Instructor Notes */}
                <div className="space-y-2 pt-2 border-t border-paper-border">
                  <label className="block text-xs font-semibold text-navy">
                    Instructor Adjudication Note <span className="text-ink-400 font-normal">(Recorded in official academic record)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={proctorComment}
                    onChange={(e) => setProctorComment(e.target.value)}
                    placeholder="Enter reason for upholding penalty or granting retake..."
                    className="w-full px-3 py-2 text-xs bg-paper-desk border border-paper-border rounded-lg text-navy focus:outline-none focus:ring-2 focus:ring-coral-500"
                  />
                </div>

                {/* Adjudication Actions */}
                <div className="pt-4 border-t border-paper-border flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="text-xs text-ink-500">
                    Action will update the student's exam attempt status immediately.
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReviewViolation('DISMISS')}
                      className="gap-1.5 border-sage-500 text-sage-800 hover:bg-sage-50"
                    >
                      <UserCheck className="w-4 h-4 text-sage-600" />
                      Dismiss Flag (Allow Retake)
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleReviewViolation('UPHOLD')}
                      className="gap-1.5 bg-coral-600 hover:bg-coral-700"
                    >
                      <UserX className="w-4 h-4" />
                      Uphold Violation (Invalidate Exam)
                    </Button>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="p-8 text-center text-ink-500">
                <ShieldCheck className="w-10 h-10 text-sage-600 mx-auto mb-2" />
                <h4 className="font-bold text-navy">Select a flagged exam attempt</h4>
                <p className="text-xs mt-1">Select an attempt from the left to inspect side-by-side photographic evidence.</p>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

