# StudySync AI — Frontend Application

Modern offline-first web interface for **StudySync AI**, built with React 18, TypeScript, Vite, and Tailwind CSS.

---

## ⚡ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Vite Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

Or simply double-click **`run.bat`** on Windows.

---

## 🔧 Environment Configuration

By default, the Vite dev server proxies API calls (`/api`, `/auth`, `/quiz`, `/documents`, etc.) directly to the backend at `http://localhost:8000`.

To customize the backend URL, create a `.env` file in this folder:
```env
VITE_API_URL=http://localhost:8000
```

---

## 📦 Scripts

- `npm run dev`: Start local development server on port 5173 with Hot Module Replacement (HMR).
- `npm run build`: Typecheck with `tsc` and create optimized production build in `dist/`.
- `npm run preview`: Preview the production build locally.
