export type UserRole = 'STUDENT' | 'TEACHER';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface Document {
  id: number;
  filename: string;
  subject?: string | null;
  upload_date: string;
  chunk_count: number;
  status: 'pending' | 'indexed' | 'failed';
  error_message?: string | null;
}

export interface BatchUploadItem {
  id: string;
  file: File;
  subject: string;
  status: 'queued' | 'extracting' | 'chunking' | 'indexed' | 'ready' | 'error';
  progress: number;
  error?: string;
  documentId?: number;
}

export type NoteStyle = 'summary' | 'bullet' | 'exam-oriented' | 'cornell' | 'flashcards' | 'mindmap';

export type ExplainMode = 'beginner' | 'simple' | 'exam' | 'interview' | 'one-line';

export interface ExplainResponse {
  mode: ExplainMode;
  explanation: string;
  sources: string[];
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  topic?: string;
}

export type QuestionType = 'MCQ' | 'Short Answer' | 'True/False';

export interface QuizQuestion {
  id: number;
  question: string;
  question_type: QuestionType;
  difficulty: 'easy' | 'medium' | 'hard';
  options?: string[];
  topic?: string;
}

export interface QuizGenerateRequest {
  document_id: number;
  easy: number;
  medium: number;
  hard: number;
  question_types: string[];
  proctoring_enabled?: boolean;
}


export interface QuizAnswerSubmit {
  quiz_question_id: number;
  student_answer: string;
}

export interface QuizSubmitResponse {
  score: number;
  total: number;
  answers_breakdown?: Array<{
    question_id: number;
    question: string;
    student_answer: string;
    correct_answer: string;
    is_correct: boolean;
    explanation?: string;
  }>;
}

export interface TopicPerformance {
  topic: string;
  percentage: number;
  status: 'Strong' | 'Good' | 'Weak' | 'Very Weak';
  reason?: string;
}

export interface KnowledgeGapResponse {
  quiz_id: number;
  topics: TopicPerformance[];
  weak_topics: string[];
}

export interface PaperQuestion {
  id: number;
  question_text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question_type: string;
  marks: number;
  blooms_level?: 'Remember' | 'Understand' | 'Apply' | 'Analyze' | 'Evaluate' | 'Create';
  co_mapped?: string;
}

export interface QuestionPaper {
  paper_id: number;
  subject: string;
  total_marks: number;
  units?: string[];
  questions: PaperQuestion[];
  status?: 'Needs review' | 'Changes requested' | 'Approved';
  created_at?: string;
  review_comments?: string;
  reviewed_by?: string;
  reviewed_at?: string;
}

export interface ExamTrendTopic {
  topic: string;
  appeared_in: number;
  frequency_score?: number;
  last_appeared_year?: string;
}

export interface ExamTrendResponse {
  papers_analyzed: number;
  frequent_topics: ExamTrendTopic[];
  difficulty_breakdown?: { easy: number; medium: number; hard: number };
  question_type_breakdown?: { mcq: number; short: number; long: number };
}

export interface BloomClassification {
  id: number;
  question_text: string;
  level: 'Remember' | 'Understand' | 'Apply' | 'Analyze' | 'Evaluate' | 'Create';
  confidence: number;
  justification: string;
}

export interface CourseOutcome {
  code: string;
  title: string;
  description: string;
  targetAttainment: number;
}

export interface FocusSessionLog {
  id: string;
  subject: string;
  targetMinutes: number;
  focusedMinutes: number;
  distractionsCaught: number;
  longestStreakMinutes: number;
  timestamp: string;
  status: 'completed' | 'reset';
}

export interface SystemStats {
  totalDocuments: number;
  totalVectors: number;
  storageUsedMb: number;
  lastIndexBuild: string;
  ollamaConnected: boolean;
  embeddingModel: string;
  llmModel: string;
  healthyCount: number;
  failedCount: number;
}

export interface ProctorStatusResponse {
  quiz_id: number;
  proctoring_enabled: boolean;
  status: 'NOT_REQUIRED' | 'ACTIVE' | 'PASSED' | 'FLAGGED_MISMATCH' | 'FLAGGED_NO_FACE' | 'FLAGGED_TERMINATED' | 'FLAGGED_CHEATING' | string;
  consecutive_mismatches: number;
  max_mismatches: number;
  flagged_reason?: string | null;
  flagged_at?: string | null;
  has_reference_snapshot: boolean;
}

export interface ProctorVerifyResponse {
  quiz_id: number;
  face_detected: boolean;
  is_match: boolean;
  similarity: number;
  consecutive_mismatches: number;
  max_mismatches: number;
  action: 'CONTINUE' | 'WARNING' | 'TERMINATE';
  status: string;
  message: string;
}

export interface FlaggedAttempt {
  quiz_id: number;
  user_id: number;
  student_name: string;
  student_email: string;
  document_title: string;
  status: string;
  flagged_reason?: string | null;
  flagged_at?: string | null;
  consecutive_mismatches: number;
  reference_snapshot?: string | null;
  last_snapshot?: string | null;
}

