import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { ProtectedRoute } from './components/shared/ProtectedRoute';
import { NavBar } from './components/shared/NavBar';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { WeddingsPage } from './pages/WeddingsPage';
import { WeddingDashboardPage } from './pages/WeddingDashboardPage';
import { GuestsPage } from './pages/GuestsPage';
import { EventsPage } from './pages/EventsPage';
import { AdminPage } from './pages/AdminPage';
import { WeddingSummaryPage } from './pages/WeddingSummaryPage';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ErrorBoundary>
      <AuthProvider>
        <NavBar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/weddings" element={<WeddingsPage />} />
              <Route path="/weddings/:weddingId" element={<WeddingDashboardPage />} />
              <Route path="/weddings/:weddingId/guests" element={<GuestsPage />} />
              <Route path="/weddings/:weddingId/events" element={<EventsPage />} />
              <Route path="/weddings/:weddingId/summary" element={<WeddingSummaryPage />} />
            </Route>

            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="/admin" element={<AdminPage />} />
            </Route>
          </Routes>
        </main>
      </AuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  </React.StrictMode>
);
