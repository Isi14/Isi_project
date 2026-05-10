import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import SupervisorRegisterPage from './pages/auth/SupervisorRegisterPage';
import IndustryRegisterPage from './pages/auth/IndustryRegisterPage';
import FabricationPage from './pages/FabricationPage';

// Student Portal
import StudentLayout from './pages/student/StudentLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentLogs from './pages/student/StudentLogs';
import StudentMilestones from './pages/student/StudentMilestones';
import StudentProfile from './pages/student/StudentProfile';

// Industry Supervisor Portal
import IndustryLayout from './pages/supervisor/industry/IndustryLayout';
import IndustryDashboard from './pages/supervisor/industry/IndustryDashboard';
import IndustryStudents from './pages/supervisor/industry/IndustryStudents';
import IndustryLogs from './pages/supervisor/industry/IndustryLogs';
import IndustryProfile from './pages/supervisor/industry/IndustryProfile';

// Academic Supervisor Portal
import AcademicLayout from './pages/supervisor/academic/AcademicLayout';
import AcademicDashboard from './pages/supervisor/academic/AcademicDashboard';
import AcademicStudents from './pages/supervisor/academic/AcademicStudents';
import AcademicVisits from './pages/supervisor/academic/AcademicVisits';
import AcademicLogs from './pages/supervisor/academic/AcademicLogs';
import AcademicProfile from './pages/supervisor/academic/AcademicProfile';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Auth Routes */}
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route path="/auth/register-supervisor" element={<SupervisorRegisterPage />} />
          <Route path="/auth/register-industry" element={<IndustryRegisterPage />} />
          
          {/* Student Portal Routes */}
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="logs" element={<StudentLogs />} />
            <Route path="tasks" element={<StudentMilestones />} />
            <Route path="profile" element={<StudentProfile />} />
          </Route>

          {/* Industry Supervisor Portal */}
          <Route path="/industry" element={<IndustryLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<IndustryDashboard />} />
            <Route path="students" element={<IndustryStudents />} />
            <Route path="logs" element={<IndustryLogs />} />
            <Route path="profile" element={<IndustryProfile />} />
          </Route>

          {/* Academic Supervisor Portal */}
          <Route path="/academic" element={<AcademicLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AcademicDashboard />} />
            <Route path="students" element={<AcademicStudents />} />
            <Route path="logs" element={<AcademicLogs />} />
            <Route path="visits" element={<AcademicVisits />} />
            <Route path="profile" element={<AcademicProfile />} />
          </Route>

          {/* Default redirect to login for now */}
          <Route path="/" element={<Navigate to="/auth/login" replace />} />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/auth/login" replace />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
