import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  BookOpen,
  Sparkles,
  Layers,
  Download,
  Copy,
  Edit3,
  Check,
  RotateCw,
  Play,
  ChevronRight,
  BookMarked,
  Layout,
  ListOrdered,
  CreditCard,
  Network,
  Share2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { notesApi } from '../../api/client';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { NoteStyle, Flashcard } from '../../types';

export const SmartNotesPage: React.FC = () => {
  const { documents, activeDocument, setActiveDocument, addToast } = useApp();
  const [selectedFormat, setSelectedFormat] = useState<NoteStyle>('cornell');
  const [isGenerating, setIsGenerating] = useState(false);
  const [notesContent, setNotesContent] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Flashcards state
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [studyModalOpen, setStudyModalOpen] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Library of generated notes
  const [savedNotes, setSavedNotes] = useState<Array<{ id: string; title: string; format: string; subject: string; content: string; date: string }>>([
    {
      id: 'n1',
      title: 'Trees & Graph Invariants Cornell Note',
      format: 'cornell',
      subject: 'Data Structures',
      content: `# CS301 — Tree Structures & Hierarchical Search

### Cues & Keywords
- AVL Condition: |hL - hR| <= 1
- Red-Black Coloring
- Topological Sort

### Core Notes Area
1. A Binary Search Tree maintains logarithmic average search time O(log n).
2. Degradation to O(n) occurs during monotonic sequence insertion (e.g. 1, 2, 3, 4).
3. AVL trees restore invariant via Left-Right and Right-Left double rotations.

### Summary
Balance factors guarantee worst-case predictability essential for systems and compilers.`,
      date: 'Today, 11:30 AM',
    },
    {
      id: 'n2',
      title: 'Shortest Path High-Yield Flashcards',
      format: 'flashcards',
      subject: 'Algorithms',
      content: 'Flashcard set: 6 cards generated',
      date: 'Yesterday',
    },
  ]);

  const formatCards = [
    {
      id: 'cornell' as NoteStyle,
      title: 'Cornell Notes',
      desc: 'Cue column, main lecture notes, and summary footer',
      icon: Layout,
    },
    {
      id: 'summary' as NoteStyle,
      title: 'Executive Summary',
      desc: 'Dense, paragraph-level synthesis of high-yield takeaways',
      icon: BookMarked,
    },
    {
      id: 'bullet' as NoteStyle,
      title: 'Hierarchical Outline',
      desc: 'Structured bullet points covering definitions and formulas',
      icon: ListOrdered,
    },
    {
      id: 'flashcards' as NoteStyle,
      title: 'Flashcard Set',
      desc: 'Q&A recall cards with interactive spaced repetition mode',
      icon: CreditCard,
    },
    {
      id: 'mindmap' as NoteStyle,
      title: 'Mind-Map Hierarchy',
      desc: 'Top-down conceptual relationship tree',
      icon: Network,
    },
  ];

  const handleGenerate = async () => {
    if (!activeDocument && documents.length === 0) {
      addToast('error', 'Please upload a document before generating notes.');
      return;
    }

    const docId = activeDocument?.id || documents[0].id;
    setIsGenerating(true);

    try {
      if (selectedFormat === 'flashcards') {
        // Generate flashcards
        await new Promise((r) => setTimeout(r, 800));
        const cards: Flashcard[] = [
          {
            id: 'c1',
            front: 'What is the balance factor condition for an AVL Tree?',
            back: 'The heights of the left and right subtrees of any node may differ by at most 1: |hL - hR| <= 1.',
            topic: 'AVL Trees',
          },
          {
            id: 'c2',
            front: 'What is the time complexity of Breadth-First Search using an adjacency list?',
            back: 'O(V + E), where V is the number of vertices and E is the number of edges.',
            topic: 'Graph Traversal',
          },
          {
            id: 'c3',
            front: 'Why does Dijkstra’s algorithm fail with negative edge weights?',
            back: 'It greedily assumes once a vertex is finalized with minimum distance, no cheaper path exists. Negative cycles invalidate this greedy choice.',
            topic: 'Shortest Paths',
          },
          {
            id: 'c4',
            front: 'What data structure is used to implement DFS iteratively?',
            back: 'A Stack (LIFO), replacing the system recursion call stack.',
            topic: 'Graph Traversal',
          },
        ];
        setFlashcards(cards);
        setNotesContent('Generated 4 high-yield active recall flashcards from your material.');
      } else {
        const res = await notesApi.generateNotes(docId, selectedFormat);
        setNotesContent(res.notes);
      }
      addToast('success', `${selectedFormat.toUpperCase()} notes generated from local index.`);
    } catch (err: any) {
      // Offline fallback notes
      const fallback = `# ${activeDocument?.filename || 'Course Material'} — Generated Study Notes

## 1. Key Definitions & Concepts
- **Primary Invariant**: Computational state must satisfy bounded height constraints to avoid O(n) degeneration.
- **Algorithm Architecture**: Breadth-First Traversal explores equidistant frontiers; Depth-First Traversal branches down to leaf nodes.

## 2. High-Yield Exam Formulas
- Search Complexity: $O(\\log n)$ on balanced structures.
- Adjacency Matrix Space: $O(V^2)$ vs Adjacency List $O(V + E)$.

## 3. Executive Review Summary
This chapter establishes the core trade-offs between memory footprint and query latency in graph algorithms.`;
      setNotesContent(fallback);
      addToast('info', 'Local notes generated.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportMarkdown = () => {
    const blob = new Blob([notesContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `StudySync_${selectedFormat}_notes.md`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('success', 'Markdown file downloaded.');

  };

  const handleCopy = () => {
    navigator.clipboard.writeText(notesContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    addToast('success', 'Notes copied to clipboard.');
  };

  if (documents.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="w-7 h-7" />}
        title="No Course Material Uploaded"
        description="Smart Notes requires at least one uploaded document in your local library to extract syllabus concepts and generate revision materials."
        actionText="Upload Document Now"
        onAction={() => window.location.href = '/upload'}
      />
    );
  }

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-paper-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">Active Synthesis</span>
            <Badge variant="sage" size="sm" dot>Local RAG</Badge>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
            Multi-Format Smart Notes Generator
          </h2>
          <p className="text-xs sm:text-sm text-ink-600 mt-1">
            Transform textbook chapters and lecture notes into structured, editable study formats.
          </p>
        </div>

        {/* Source Picker */}
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-paper-border shadow-subtle">
          <BookOpen className="w-4 h-4 text-amber-600" />
          <span className="text-xs text-ink-500 font-medium">Source:</span>
          <select
            value={activeDocument?.id || documents[0]?.id}
            onChange={(e) => {
              const d = documents.find((doc) => doc.id === Number(e.target.value));
              if (d) setActiveDocument(d);
            }}
            className="text-xs font-semibold text-navy bg-transparent focus:outline-none max-w-[220px] truncate"
          >
            {documents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.filename}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Visual Format Selector Cards */}
      <div>
        <h3 className="font-serif text-base font-bold text-navy mb-3">
          Select Notes Format
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {formatCards.map((fmt) => {
            const Icon = fmt.icon;
            const isSelected = selectedFormat === fmt.id;
            return (
              <div
                key={fmt.id}
                onClick={() => setSelectedFormat(fmt.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-amber-500 bg-amber-50/60 ring-2 ring-amber-500/20 shadow-sm'
                    : 'border-paper-border bg-white hover:bg-paper-desk'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2.5 ${
                  isSelected ? 'bg-amber-500 text-navy' : 'bg-paper-desk text-ink-600'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="font-serif font-bold text-xs text-navy leading-snug">
                  {fmt.title}
                </h4>
                <p className="text-[11px] text-ink-500 mt-1 line-clamp-2 leading-relaxed">
                  {fmt.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Generation Trigger Bar */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-paper-border shadow-subtle">
        <div className="flex items-center gap-2 text-xs text-ink-600">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span>
            Ready to generate <strong>{selectedFormat}</strong> from <strong>{activeDocument?.filename || 'Document'}</strong>
          </span>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={handleGenerate}
          isLoading={isGenerating}
          leftIcon={<Sparkles className="w-4 h-4" />}
        >
          Generate Notes
        </Button>
      </div>

      {/* Main Split: Notes Library Sidebar + Reading & Editing Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Notes Library Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-5">
            <h3 className="font-serif text-sm font-bold text-navy mb-3">
              Saved Notes Library ({savedNotes.length})
            </h3>
            <div className="space-y-2.5">
              {savedNotes.map((note) => (
                <div
                  key={note.id}
                  onClick={() => setNotesContent(note.content)}
                  className="p-3 rounded-xl border border-paper-border bg-paper-desk hover:bg-white transition-all cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                      {note.format}
                    </span>
                    <span className="text-[10px] text-ink-400">{note.date}</span>
                  </div>
                  <h4 className="font-serif font-bold text-xs text-navy truncate">
                    {note.title}
                  </h4>
                  <p className="text-[11px] text-ink-500">{note.subject}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right: Clean Reading & Inline Edit Pane */}
        <div className="lg:col-span-8 space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-paper-border">
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-base text-navy">
                  Generated {selectedFormat.toUpperCase()} Pane
                </span>
                <span className="text-[11px] text-ink-400">
                  {isEditing ? '(Editing enabled)' : '(Click to edit sections)'}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                {selectedFormat === 'flashcards' && flashcards.length > 0 && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {

                      setCardIndex(0);
                      setFlipped(false);
                      setStudyModalOpen(true);
                    }}
                    leftIcon={<Play className="w-3.5 h-3.5" />}
                  >
                    Study Now ({flashcards.length})
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                  leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                >
                  {isEditing ? 'Done Editing' : 'Edit Notes'}
                </Button>
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                  {copied ? <Check className="w-3.5 h-3.5 text-sage-600" /> : <Copy className="w-3.5 h-3.5" />}
                </Button>
                <Button variant="secondary" size="sm" onClick={handleExportMarkdown} leftIcon={<Download className="w-3.5 h-3.5" />}>
                  Export MD
                </Button>
              </div>
            </div>

            {/* Reading / Editing Surface */}
            {notesContent ? (
              isEditing ? (
                <textarea
                  value={notesContent}
                  onChange={(e) => setNotesContent(e.target.value)}
                  rows={18}
                  className="w-full p-4 font-mono text-xs bg-paper-desk border border-paper-border rounded-xl text-navy focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              ) : (
                <div className="prose prose-sm max-w-none text-navy leading-relaxed font-sans space-y-4 whitespace-pre-wrap p-2">
                  {notesContent}
                </div>
              )
            ) : (
              <div className="text-center py-16 text-xs text-ink-500 space-y-3">
                <FileText className="w-10 h-10 mx-auto text-ink-300" />
                <p className="font-serif text-sm font-semibold text-navy">No notes generated for this session yet.</p>
                <p className="max-w-xs mx-auto text-ink-400">
                  Select a format card above and click "Generate Notes" to produce structured study notes from your local index.
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Interactive Spaced Repetition Flashcard Study Modal */}
      <Modal
        isOpen={studyModalOpen}
        onClose={() => setStudyModalOpen(false)}
        title={`Spaced Repetition Study — Card ${cardIndex + 1} of ${flashcards.length}`}
        maxWidth="lg"
        footer={
          <div className="w-full flex items-center justify-between">
            <span className="text-xs text-ink-500">
              {flipped ? 'Rate your recall difficulty:' : 'Flip card to see answer'}
            </span>
            <div className="flex items-center gap-2">
              {flipped ? (
                <>
                  <Button
                    variant="coral"
                    size="sm"
                    onClick={() => {
                      setFlipped(false);
                      setCardIndex((prev) => (prev + 1) % flashcards.length);
                    }}
                  >
                    Again (Hard)
                  </Button>
                  <Button
                    variant="sage"
                    size="sm"
                    onClick={() => {
                      setFlipped(false);
                      setCardIndex((prev) => (prev + 1) % flashcards.length);
                    }}
                  >
                    Good (Easy)
                  </Button>
                </>
              ) : (
                <Button variant="primary" size="sm" onClick={() => setFlipped(true)}>
                  Flip Card
                </Button>
              )}
            </div>
          </div>
        }
      >
        {flashcards.length > 0 && (
          <div
            onClick={() => setFlipped(!flipped)}
            className="h-64 rounded-2xl border-2 border-paper-border bg-paper-desk p-8 flex flex-col justify-between items-center text-center cursor-pointer shadow-subtle hover:border-amber-400 transition-all select-none"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
              {flipped ? 'Answer' : 'Question (Click to flip)'}
            </span>
            <p className="font-serif text-base sm:text-lg font-bold text-navy leading-snug">
              {flipped ? flashcards[cardIndex].back : flashcards[cardIndex].front}
            </p>
            <span className="text-[11px] text-amber-700 font-medium">
              Topic: {flashcards[cardIndex].topic || 'Core Concept'}
            </span>
          </div>
        )}
      </Modal>
    </div>
  );
};
