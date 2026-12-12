import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ExamSetupProvider } from './context/ExamSetupContext';
import ProtectedRoute from './components/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import WelcomeDashboard from './pages/WelcomeDashboard';
import PaperSelectionPage from './pages/PaperSelectionPage';
import LanguageSelectionPage from './pages/LanguageSelectionPage';
import PaperIISubjectPage from './pages/PaperIISubjectPage';
import InstructionsPage from './pages/InstructionsPage';
import LiveExamPage from './pages/LiveExamPage';
import ResultPage from './pages/ResultPage';
import ReviewPage from './pages/ReviewPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ExamHistoryPage from './pages/ExamHistoryPage';
import PracticePage from './pages/PracticePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminQuestionBankPage from './pages/AdminQuestionBankPage';

export default function App() {
  return (
    <AuthProvider>
      <ExamSetupProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <WelcomeDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/papers"
              element={
                <ProtectedRoute>
                  <PaperSelectionPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/languages"
              element={
                <ProtectedRoute>
                  <LanguageSelectionPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/paper-ii-subject"
              element={
                <ProtectedRoute>
                  <PaperIISubjectPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/instructions"
              element={
                <ProtectedRoute>
                  <InstructionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/exam/:attemptId"
              element={
                <ProtectedRoute>
                  <LiveExamPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/result/:attemptId"
              element={
                <ProtectedRoute>
                  <ResultPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/review/:attemptId"
              element={
                <ProtectedRoute>
                  <ReviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/analytics/:attemptId"
              element={
                <ProtectedRoute>
                  <AnalyticsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <ExamHistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/practice"
              element={
                <ProtectedRoute>
                  <PracticePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/questions"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminQuestionBankPage />
                </ProtectedRoute>
              }
            />

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </ExamSetupProvider>
    </AuthProvider>
  );
}
