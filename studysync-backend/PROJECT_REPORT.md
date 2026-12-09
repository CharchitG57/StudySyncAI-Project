# StudySync AI — Backend System Architecture & Technical Report

**Document Version:** 1.0.0  
**Target Environment:** Python 3.11 / 3.12 (FastAPI, SQLite, ChromaDB, Pillow, NumPy)  
**Classification:** Academic Learning & Proctored Assessment Platform  

---

## 1. Executive Summary & Design Philosophy

StudySync AI is an **offline-first academic intelligence platform** engineered to solve a fundamental issue in contemporary educational software: over-dependence on public cloud infrastructure, external model APIs, and data-leaking RAG pipelines.

Unlike conventional academic applications that transmit student syllabi, question papers, and exam logs to third-party endpoints, StudySync AI executes all retrieval-augmented generation (RAG), vector similarity searches, and biometric proctoring routines directly on local hardware.

### Key Differentiators:
1. **Data Sovereignty**: Course notes, textbooks, and examination materials are vectorized into a local on-device ChromaDB repository without leaving the host environment.
2. **Deterministic Fallbacks**: If a local LLM runner (such as Ollama) is uninitialized or offline, the platform seamlessly switches to deterministic local algorithmic summarizers and syllabus extractors with zero application crashes.
3. **Biometric Session Verification**: An embedded spatial luminance and edge-gradient facial descriptor engine performs real-time identity verification during examinations, automatically terminating attempts flagged for unauthorized impersonation.

---

## 2. System Architecture

```
                 +---------------------------------------+
                 |       Client Application (Vite/React) |
                 +-------------------+-------------------+
                                     |
                                REST API
                                (Port 8000)
                                     v
                 +---------------------------------------+
                 |          FastAPI ASGI Server          |
                 +----+---------------+-------------+----+
                      |               |             |
                      v               v             v
            +-------------+    +-------------+  +-------------+
            | Auth & RBAC |    |   RAG Engine|  | Proctoring  |
            | Router      |    | & Documents |  | Engine      |
            +------+------+    +------+------+  +------+------+
                   |                  |                |
                   v                  v                v
            +-------------+    +-------------+  +-------------+
            |  SQLite DB  |    |  ChromaDB   |  | NumPy/PIL   |
            | (Users/Logs)|    |  (Vectors)  |  | Descriptors |
            +-------------+    +-------------+  +-------------+
```

### Core Architectural Layers:
* **Presentation & Ingestion Layer**: Handles multipart document uploads (PDF, DOCX, TXT), validates file boundaries, and assigns academic course subjects.
* **Vector Embeddings & Storage**: Integrates with local persistent ChromaDB collections, chunking documents into contextual semantic segments (512-token windows with 64-token overlap).
* **Identity Verification Subsystem**: Analyzes base64 video frames from client webcams, calculating 96-dimensional normalized spatial feature vectors to detect cheating during question answering.
* **Relational Persistence**: Uses SQLite via SQLAlchemy ORM for lightning-fast, zero-configuration persistence across sessions, users, quizzes, and proctoring audit trails.

---

## 3. Proctoring & Cheating Prevention Engine

### Theoretical Model
Traditional browser proctoring often depends on heavyweight cloud neural networks or intrusive browser extensions. StudySync AI implements a lightweight, mathematical computer vision descriptor pipeline:
1. **Luminance Normalization**: Resizes the webcam frame to an $8 \times 8$ grayscale matrix to measure spatial luminance distributions across 64 discrete quadrants.
2. **Edge-Gradient Vectorization**: Computes vertical and horizontal discrete spatial gradients ($\Delta x, \Delta y$) mapped to a downsampled $4 \times 4$ tensor (32 dimensions) to capture contour and silhouette structure.
3. **Descriptor Assembly**: Produces a unit-normalized 96-dimensional descriptor vector $\mathbf{v} \in \mathbb{R}^{96}$.
4. **Cosine Similarity Metric**:
   $$\text{Sim}(\mathbf{v}_{\text{ref}}, \mathbf{v}_{\text{cand}}) = \frac{\mathbf{v}_{\text{ref}} \cdot \mathbf{v}_{\text{cand}}}{\|\mathbf{v}_{\text{ref}}\| \|\mathbf{v}_{\text{cand}}\|}$$

### Real-Time Answer Lockout
When a student attempts to answer a question (`is_answer_attempt: true`), the candidate snapshot is evaluated immediately. If a mismatch is detected ($\text{Sim} < 0.65$) or no face is detected:
* The session state transitions immediately to `FLAGGED_CHEATING`.
* The exam is automatically closed and terminated.
* A disciplinary audit record is logged with visual evidence for instructor review.

---

## 4. API Endpoints Reference

### Authentication & Users
* `POST /auth/register` — Registers student or teacher credentials with bcrypt password hashing.
* `POST /auth/login` — Issues OAuth2 compliant Bearer JWT access tokens.
* `GET /auth/me` — Retrieves authenticated user profile and permissions.

### Document Management & RAG
* `POST /documents/upload` — Ingests syllabus documents, extracts text, and vectorizes into ChromaDB.
* `GET /documents/` — Lists indexed documents and metadata for the current user.
* `DELETE /documents/{id}` — Removes document and purges its vector embeddings.

### Proctoring & Academic Integrity
* `POST /quiz/{id}/proctor/start` — Registers reference face snapshot at session start.
* `POST /quiz/{id}/proctor/verify` — Evaluates periodic frames or real-time answer attempts.
* `POST /quiz/{id}/proctor/flag` — Enforces immediate cheating termination.
* `GET /teacher/proctor/flagged-attempts` — Allows instructors to inspect flagged exams.
* `POST /teacher/proctor/review/{id}` — Permits instructors to uphold or dismiss violations.

---

## 5. Execution & Deployment

### Quick Launch (Windows)
Double-click **`run.bat`** in this directory.

### Manual Terminal Execution
```powershell
# 1. Activate Virtual Environment
.\.venv\Scripts\activate

# 2. Start Uvicorn Server
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
API Documentation will be live at: `http://localhost:8000/docs`
