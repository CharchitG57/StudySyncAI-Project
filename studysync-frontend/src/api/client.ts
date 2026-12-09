import {
  User,
  Document,
  ExplainResponse,
  ExplainMode,
  NoteStyle,
  QuizGenerateRequest,
  QuizQuestion,
  QuizAnswerSubmit,
  QuizSubmitResponse,
  KnowledgeGapResponse,
  QuestionPaper,
  ExamTrendResponse,
  SystemStats,
  ProctorStatusResponse,
  ProctorVerifyResponse,
  FlaggedAttempt,
} from '../types';


const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000';


class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('studysync_token');
  const headers = new Headers(options.headers || {});

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // If not FormData, default content-type to application/json
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const url = `${API_BASE}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      // Clear token on 401
      localStorage.removeItem('studysync_token');
    }

    if (!response.ok) {
      let errorDetail = 'Request failed';
      try {
        const errorJson = await response.json();
        errorDetail = errorJson.detail || errorJson.message || JSON.stringify(errorJson);
      } catch {
        errorDetail = await response.text() || response.statusText;
      }
      throw new ApiError(response.status, errorDetail);
    }

    // If 204 or empty response
    if (response.status === 204) {
      return {} as T;
    }

    return await response.json();
  } catch (err: any) {
    if (err instanceof ApiError) {
      throw err;
    }
    // Network error (backend down)
    throw new ApiError(0, err.message || 'Unable to connect to local StudySync server. Is the backend running on port 8000?');
  }
}

// ----------------------------------------------------
// AUTH API
// ----------------------------------------------------
export const authApi = {
  async login(formData: FormData): Promise<{ access_token: string; token_type: string }> {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      body: formData, // OAuth2PasswordRequestForm expects form-encoded or FormData
    });

    if (!response.ok) {
      const errorJson = await response.json().catch(() => ({}));
      throw new ApiError(response.status, errorJson.detail || 'Login failed');
    }

    const data = await response.json();
    localStorage.setItem('studysync_token', data.access_token);
    return data;
  },

  async register(data: {
    name: string;
    email: string;
    password: string;
    role: 'STUDENT' | 'TEACHER';
    teacher_registration_code?: string | null;
  }): Promise<User> {
    return request<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getMe(): Promise<User> {
    return request<User>('/auth/me');
  },

  logout() {
    localStorage.removeItem('studysync_token');
    localStorage.removeItem('studysync_user');
  },
};

// ----------------------------------------------------
// DOCUMENTS API
// ----------------------------------------------------
export const documentsApi = {
  async upload(file: File, subject?: string): Promise<Document> {
    const formData = new FormData();
    formData.append('file', file);
    if (subject) formData.append('subject', subject);

    return request<Document>('/documents/upload', {
      method: 'POST',
      body: formData,
    });
  },

  async list(): Promise<Document[]> {
    return request<Document[]>('/documents/');
  },

  async delete(documentId: number): Promise<{ deleted: boolean; id: number }> {
    return request<{ deleted: boolean; id: number }>(`/documents/${documentId}`, {
      method: 'DELETE',
    });
  },

  async retry(documentId: number): Promise<Document> {
    return request<Document>(`/documents/${documentId}/retry`, {
      method: 'POST',
    });
  },

  getFileUrl(documentId: number): string {
    const token = localStorage.getItem('studysync_token');
    return `${API_BASE}/documents/${documentId}/file?token=${token || ''}`;
  },
};

// ----------------------------------------------------
// NOTES & DOUBT SOLVER (RAG EXPLAIN) API
// ----------------------------------------------------
export const notesApi = {
  async generateNotes(documentId: number, style: NoteStyle = 'bullet'): Promise<{ document_id: number; style: string; notes: string }> {
    // Map custom frontend styles to supported backend styles (summary, bullet, exam-oriented)
    const backendStyle = (style === 'summary' || style === 'bullet' || style === 'exam-oriented')
      ? style
      : 'bullet';

    return request<{ document_id: number; style: string; notes: string }>('/notes/generate', {
      method: 'POST',
      body: JSON.stringify({ document_id: documentId, style: backendStyle }),
    });
  },

  async explainTopic(documentId: number, topic: string, mode: ExplainMode = 'simple'): Promise<ExplainResponse> {
    return request<ExplainResponse>('/notes/explain', {
      method: 'POST',
      body: JSON.stringify({ document_id: documentId, topic, mode }),
    });
  },
};

// ----------------------------------------------------
// ADAPTIVE QUIZ API
// ----------------------------------------------------
export const quizApi = {
  async generateQuiz(payload: QuizGenerateRequest): Promise<{ quiz_id: number; questions: QuizQuestion[] }> {
    return request<{ quiz_id: number; questions: QuizQuestion[] }>('/quiz/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async submitAnswers(quizId: number, answers: QuizAnswerSubmit[]): Promise<QuizSubmitResponse> {
    return request<QuizSubmitResponse>(`/quiz/${quizId}/submit`, {
      method: 'POST',
      body: JSON.stringify(answers),
    });
  },

  async getResult(quizId: number): Promise<{ quiz_id: number; score: number; total: number }> {
    return request<{ quiz_id: number; score: number; total: number }>(`/quiz/${quizId}/result`);
  },
};

// ----------------------------------------------------
// KNOWLEDGE GAP API
// ----------------------------------------------------
export const gapsApi = {
  async getGaps(quizId: number): Promise<KnowledgeGapResponse> {
    return request<KnowledgeGapResponse>(`/knowledge-gap/${quizId}`);
  },
};

// ----------------------------------------------------
// EXAM TRENDS API (INSTRUCTOR)
// ----------------------------------------------------
export const examTrendsApi = {
  async analyze(files: File[]): Promise<ExamTrendResponse> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    return request<ExamTrendResponse>('/exam-trends/analyze', {
      method: 'POST',
      body: formData,
    });
  },
};

// ----------------------------------------------------
// TEACHER / QUESTION PAPER API (INSTRUCTOR)
// ----------------------------------------------------
export const teacherApi = {
  async generateQuestionPaper(payload: {
    subject: string;
    units: string[];
    total_marks: number;
    num_questions: number;
    easy_pct: number;
    medium_pct: number;
    hard_pct: number;
    question_types: string[];
  }): Promise<QuestionPaper> {
    return request<QuestionPaper>('/teacher/question-paper/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getQuestionPaper(paperId: number): Promise<QuestionPaper> {
    return request<QuestionPaper>(`/teacher/question-paper/${paperId}`);
  },

  async listQuestionPapers(): Promise<QuestionPaper[]> {
    return request<QuestionPaper[]>('/teacher/question-papers');
  },

  async reviewQuestionPaper(paperId: number, data: { status: 'Approved' | 'Changes requested' | 'Needs review'; comments?: string }): Promise<QuestionPaper> {
    return request<QuestionPaper>(`/teacher/question-paper/${paperId}/review`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// ----------------------------------------------------
// SYSTEM / LOCAL VECTOR STORAGE STATS API
// ----------------------------------------------------
export const systemApi = {
  async getStats(): Promise<SystemStats> {
    return request<SystemStats>('/system/stats');
  },
  async rebuildIndex(): Promise<{ success: boolean; message: string }> {
    return request<{ success: boolean; message: string }>('/system/rebuild-index', {
      method: 'POST',
    });
  },
  async clearCache(): Promise<{ success: boolean; clearedMb: number }> {
    return request<{ success: boolean; clearedMb: number }>('/system/clear-cache', {
      method: 'POST',
    });
  }
};

// ----------------------------------------------------
// EXAM PROCTORING & IDENTITY VERIFICATION API
// ----------------------------------------------------
export const proctorApi = {
  async start(quizId: number, referenceSnapshot: string, enabled: boolean = true): Promise<ProctorStatusResponse> {
    return request<ProctorStatusResponse>(`/quiz/${quizId}/proctor/start`, {
      method: 'POST',
      body: JSON.stringify({ reference_snapshot: referenceSnapshot, proctoring_enabled: enabled }),
    });
  },

  async verify(
    quizId: number,
    frameSnapshot: string,
    simMismatch: boolean = false,
    simNoFace: boolean = false,
    isAnswerAttempt: boolean = false,
    reason?: string
  ): Promise<ProctorVerifyResponse> {
    return request<ProctorVerifyResponse>(`/quiz/${quizId}/proctor/verify`, {
      method: 'POST',
      body: JSON.stringify({
        frame_snapshot: frameSnapshot,
        is_simulation_mismatch: simMismatch,
        is_simulation_no_face: simNoFace,
        is_answer_attempt: isAnswerAttempt,
        reason: reason,
      }),
    });
  },

  async getStatus(quizId: number): Promise<ProctorStatusResponse> {
    return request<ProctorStatusResponse>(`/quiz/${quizId}/proctor/status`);
  },

  async flag(
    quizId: number,
    frameSnapshot: string = '',
    reason: string = 'Cheating in the assessment: Unauthorized person attempted to answer quiz questions.'
  ): Promise<ProctorVerifyResponse> {
    return request<ProctorVerifyResponse>(`/quiz/${quizId}/proctor/flag`, {
      method: 'POST',
      body: JSON.stringify({ frame_snapshot: frameSnapshot, reason }),
    });
  },

  async listFlaggedAttempts(): Promise<FlaggedAttempt[]> {
    return request<FlaggedAttempt[]>('/teacher/proctor/flagged-attempts');
  },

  async reviewFlaggedAttempt(
    quizId: number,
    action: 'UPHOLD' | 'DISMISS',
    notes?: string
  ): Promise<{ quiz_id: number; status: string; flagged_reason?: string; message: string }> {
    return request<{ quiz_id: number; status: string; flagged_reason?: string; message: string }>(
      `/teacher/proctor/review/${quizId}`,
      {
        method: 'POST',
        body: JSON.stringify({ action, notes }),
      }
    );
  },
};

