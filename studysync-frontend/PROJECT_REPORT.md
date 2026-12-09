# StudySync AI — Frontend Architecture & Technical Report

**Document Version:** 1.0.0  
**Framework Stack:** React 18, TypeScript, Vite, Tailwind CSS  
**Target Application:** Academic Learning & Proctored Examination Suite  

---

## 1. Executive Summary & Design Aesthetics

The StudySync AI frontend is an **offline-first academic single-page application (SPA)** designed to bridge the gap between rigorous educational assessment and modern, responsive design.

### Aesthetic Principles:
* **Academic Desk Tone**: Designed with an off-white paper background (`#FAF9F6`) and ink navy accents (`#101828`), evocative of a personal study desk rather than a generic SaaS dashboard.
* **Warm Amber & Muted Sage Highlights**: Amber (`#E8A33D`) guides primary actions; sage green (`#5C8374`) denotes local offline privacy; soft coral (`#E4626F`) signals integrity warnings and cheating alerts.
* **Typographic Hierarchy**: Classical serif titles paired with grotesque sans UI typography for readability and book-like authority.

---

## 2. Directory Structure & Modular Layout

```
studysync-frontend/
├── src/
│   ├── api/             # Centralized Axios/Fetch HTTP client & endpoints
│   ├── components/
│   │   ├── common/      # Reusable primitives (Buttons, Cards, Modals, Badges)
│   │   ├── layout/      # Sidebar navigation, persistent Header, Role toggles
│   │   └── proctor/     # Exam Consent Modal, Proctor Monitor Widget, Lockout Screen
│   ├── context/         # React Context stores (AuthContext, AppContext)
│   ├── pages/
│   │   ├── home/        # Student & Instructor personalized dashboards
│   │   ├── student/     # Upload, Doubt Solver, Smart Notes, Adaptive Quiz
│   │   └── instructor/   # Question Paper Generator, CO Mapping, Proctor Review
│   └── types/           # TypeScript data models and schema definitions
├── run.bat              # One-click Windows development launcher
├── package.json         # Build dependencies and script targets
└── vite.config.ts       # Reverse proxy configuration to FastAPI (Port 8000)
```

---

## 3. Key Feature Implementations

### A. Real-Time Proctoring & Cheating Lockout
* **Identity Consent Capture** (`ExamIdentityConsentModal.tsx`):
  * Requests explicit student webcam permission before assessment entry.
  * Captures a reference snapshot and stores it strictly tied to that attempt.
  * Contains a fallback sample photo generator to ensure usability on systems without physical webcams.
* **Floating Proctor HUD** (`ProctorMonitorWidget.tsx`):
  * Minimizable floating monitor that streams camera frames without interrupting test concentration.
  * Features a built-in simulation suite allowing users to test mismatch and face-obscuration events.
* **Answer-Time Identity Check & Auto-Closure** (`AdaptiveQuizPage.tsx`):
  * Whenever a question is selected or submitted, an immediate verification is performed against the reference snapshot.
  * If an impostor is detected answering, the quiz automatically shuts down and displays a non-dismissible lockout notice: **"Notice: Cheating in the assessment"**.

### B. Dynamic Course Subject Engine (`UploadPage.tsx`)
* Features a dedicated **"+ Add New Subject Mode"** allowing students and teachers to dynamically create and tag custom subjects (e.g. *Artificial Intelligence*, *Advanced Algorithms*).
* Custom subjects are saved to persistent client-side storage (`localStorage`) and automatically populate filter dropdowns and active file upload payloads.

---

## 4. Setup & Running

### One-Click Launch (Windows)
Double-click **`run.bat`** in this directory.

### Manual Terminal Launch
```bash
# 1. Install Dependencies
npm install

# 2. Launch Vite Dev Server
npm run dev
```

Open your browser to: [http://localhost:5173](http://localhost:5173)
