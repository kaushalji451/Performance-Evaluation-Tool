import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import LoginPage from './pages/LoginPage';
import EmployeeDashboard from './pages/EmployeeDashboard';
import FeedbackHistory from './pages/FeedbackHistory';
import ManagerDashboard from './pages/ManagerDashboard';
import ManagerTeam from './pages/ManagerTeam';
import FeedbackForm from './pages/FeedbackForm';
import HRDashboard from './pages/HRDashboard';
import HREmployees from './pages/HREmployees';
import HRManagers from './pages/HRManagers';
import HRCycles from './pages/HRCycles';
import { Role } from './types';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30000,
    },
  },
});

const HomeRedirect: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) return <Navigate to="/login" />;
  const roleRedirect: Record<string, string> = {
    employee: '/employee',
    manager: '/manager',
    hr: '/hr',
  };
  return <Navigate to={roleRedirect[user.role] || '/login'} />;
};

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route element={<ProtectedRoute allowedRoles={[Role.EMPLOYEE]}><MainLayout /></ProtectedRoute>}>
              <Route path="/employee" element={<EmployeeDashboard />} />
              <Route path="/employee/history" element={<FeedbackHistory />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={[Role.MANAGER]}><MainLayout /></ProtectedRoute>}>
              <Route path="/manager" element={<ManagerDashboard />} />
              <Route path="/manager/team" element={<ManagerTeam />} />
              <Route path="/manager/feedback" element={<FeedbackForm />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={[Role.HR]}><MainLayout /></ProtectedRoute>}>
              <Route path="/hr" element={<HRDashboard />} />
              <Route path="/hr/employees" element={<HREmployees />} />
              <Route path="/hr/managers" element={<HRManagers />} />
              <Route path="/hr/cycles" element={<HRCycles />} />
            </Route>

            <Route path="/" element={<HomeRedirect />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
