import { useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import StudySessions from './pages/StudySessions';
import Topics from './pages/Topics';
import Goals from './pages/Goals';
import Analytics from './pages/Analytics';
import WeeklyReport from './pages/WeeklyReport';
import AIInsights from './pages/AIInsights';
import StudyPlan from './pages/StudyPlan';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import Landing from './pages/Landing';
import ErrorBoundary from './components/ErrorBoundary';
import { PROTECTED_PATHS } from './utils/routes';

const AmbientBackground = () => (
  <div className="ambient-bg" aria-hidden="true">
    <div className="ambient-glow ambient-glow-1" />
    <div className="ambient-glow ambient-glow-2" />
  </div>
);

/* Guest catch-all: known protected paths bounce to /login with a return path,
   everything else renders the standalone 404 */
const GuestFallback = () => {
  const location = useLocation();
  const from = `${location.pathname}${location.search}`;

  if (PROTECTED_PATHS.includes(location.pathname)) {
    return <Navigate to="/login" replace state={{ from }} />;
  }
  return <NotFound />;
};

const AppContent = () => {
  const { user, logout, isAuthenticated, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  const protectedRoute = (element) => (
    <ProtectedRoute isAuthenticated={isAuthenticated}>{element}</ProtectedRoute>
  );

  return (
    <Router>
      <ErrorBoundary>
      <AmbientBackground />
      {!isAuthenticated ? (
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="*" element={<GuestFallback />} />
        </Routes>
      ) : (
        <>
          <Navbar
            user={user}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onLogout={logout}
          />
          <div className="app-layout">
            <Sidebar
              isOpen={sidebarOpen}
              isCollapsed={sidebarCollapsed}
              user={user}
              onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
              onClose={() => setSidebarOpen(false)}
              onLogout={logout}
            />
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              {/* Authenticated users never see public auth pages */}
              <Route path="/login" element={<Navigate to="/dashboard" replace />} />
              <Route path="/register" element={<Navigate to="/dashboard" replace />} />
              <Route path="/forgot-password" element={<Navigate to="/dashboard" replace />} />
              <Route path="/reset-password/:token" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={protectedRoute(<Dashboard />)} />
              <Route path="/sessions" element={protectedRoute(<StudySessions />)} />
              <Route path="/topics" element={protectedRoute(<Topics />)} />
              <Route path="/goals" element={protectedRoute(<Goals />)} />
              <Route path="/analytics" element={protectedRoute(<Analytics />)} />
              <Route path="/weekly-report" element={protectedRoute(<WeeklyReport />)} />
              <Route path="/ai-insights" element={protectedRoute(<AIInsights />)} />
              <Route path="/study-plan" element={protectedRoute(<StudyPlan />)} />
              <Route path="/profile" element={protectedRoute(<Profile />)} />
              <Route path="/settings" element={protectedRoute(<Settings />)} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </>
      )}
      </ErrorBoundary>
    </Router>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
