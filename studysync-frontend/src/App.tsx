import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { FocusProvider } from './context/FocusContext';

// Layout
import { AppShell } from './components/layout/AppShell';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { HomePage } from './pages/home/HomePage';
import { UploadPage } from './pages/student/UploadPage';
import { IndexStatusPage } from './pages/student/IndexStatusPage';
import { DoubtSolverPage } from './pages/student/DoubtSolverPage';
import { SmartNotesPage } from './pages/student/SmartNotesPage';
import { AdaptiveQuizPage } from './pages/student/AdaptiveQuizPage';
import { KnowledgeGapsPage } from './pages/student/KnowledgeGapsPage';
import { FocusSessionPage } from './pages/student/FocusSessionPage';
import { ExamTrendsPage } from './pages/instructor/ExamTrendsPage';
import { QuestionPaperPage } from './pages/instructor/QuestionPaperPage';
import { BloomClassificationPage } from './pages/instructor/BloomClassificationPage';
import { CoMappingPage } from './pages/instructor/CoMappingPage';
import { ReviewExportPage } from './pages/instructor/ReviewExportPage';
import { SettingsPage } from './pages/SettingsPage';

// Protected Route wrapper that allows demo exploring even before signing in
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="font-serif text-sm font-semibold text-navy">Connecting to Local StudySync Desk...</p>
        </div>
      </div>
    );
  }

  // To make the product welcoming, allow direct navigation or auto-initialize guest
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* 1. Public Marketing Landing Page */}
      <Route path="/" element={<LandingPage />} />

      {/* 2. Authentication Flow */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* 3. Core Authenticated Application Shell */}
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/home" element={<HomePage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/index-status" element={<IndexStatusPage />} />
        <Route path="/doubt-solver" element={<DoubtSolverPage />} />
        <Route path="/notes" element={<SmartNotesPage />} />
        <Route path="/quiz" element={<AdaptiveQuizPage />} />
        <Route path="/gaps" element={<KnowledgeGapsPage />} />
        <Route path="/focus-session" element={<FocusSessionPage />} />

        {/* Instructor Specific Routes */}
        <Route path="/exam-trends" element={<ExamTrendsPage />} />
        <Route path="/question-paper" element={<QuestionPaperPage />} />
        <Route path="/bloom-classification" element={<BloomClassificationPage />} />
        <Route path="/co-mapping" element={<CoMappingPage />} />
        <Route path="/review" element={<ReviewExportPage />} />

        {/* Settings & Profile */}
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<SettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <FocusProvider>
            <AppRoutes />
          </FocusProvider>
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
