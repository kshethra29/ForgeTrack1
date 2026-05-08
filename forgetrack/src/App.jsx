import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import RoleGuard from './components/RoleGuard';
import AppShell from './components/layout/AppShell';

import Login from './pages/Login';
import Forbidden from './pages/Forbidden';
import DevTokens from './pages/DevTokens';
import Stub from './pages/Stub';

import Dashboard from './pages/mentor/Dashboard';
import MarkAttendance from './pages/mentor/MarkAttendance';
import StudentHistory from './pages/mentor/StudentHistory';
import Materials from './pages/mentor/Materials';
import UploadCSV from './pages/mentor/UploadCSV';

import MyAttendance from './pages/student/MyAttendance';
import UpcomingSessions from './pages/student/UpcomingSessions';
import StudentMaterials from './pages/student/StudentMaterials';

function RootRedirect() {
  const { role, loading } = useAuth();
  if (loading) return null;
  if (role === 'mentor') return <Navigate to="/dashboard" replace />;
  if (role === 'student') return <Navigate to="/me/attendance" replace />;
  return <Navigate to="/login" replace />;
}

function App() {
  return (
    <div className="app-main">
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/403" element={<Forbidden />} />
            <Route path="/dev-tokens" element={<DevTokens />} />

            <Route element={<RoleGuard><AppShell /></RoleGuard>}>
              <Route path="/" element={<RootRedirect />} />
              
              {/* Mentor Routes */}
              <Route element={<RoleGuard allowedRoles={['mentor']} />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/attendance" element={<MarkAttendance />} />
                <Route path="/history" element={<StudentHistory />} />
                <Route path="/materials" element={<Materials />} />
                <Route path="/upload" element={<UploadCSV />} />
              </Route>

              {/* Student Routes */}
              <Route element={<RoleGuard allowedRoles={['student']} />}>
                <Route path="/me/attendance" element={<MyAttendance />} />
                <Route path="/me/upcoming" element={<UpcomingSessions />} />
                <Route path="/me/materials" element={<StudentMaterials />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
      </ToastProvider>
    </div>
  );
}

export default App;
