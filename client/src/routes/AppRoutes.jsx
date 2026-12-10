import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import HomePage from '../pages/home/HomePage';
import AdminLogin from '../pages/auth/AdminLogin';
import AdminDashboard from '../pages/dashboard/AdminDashboard';
import StudentManagement from '../pages/students/StudentManagement';
import AddStudent from '../pages/students/AddStudent';
import TrainerManagement from '../pages/trainers/TrainerManagement';
import AddTrainer from '../pages/trainers/AddTrainer';
import CourseManagement from '../pages/courses/CourseManagement';
import AddCourse from '../pages/courses/AddCourse';
import AttendanceManagement from '../pages/attendance/AttendanceManagement';
import Settings from '../pages/settings/Settings';

// Wrapper to allow admin pages only after real JWT authentication
function ProtectedAdminRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-off-white text-on-surface font-body text-body-md">
        Verifying admin session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// All application routes grouped by module
export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Home Page (Default Entry Point) */}
      <Route path="/" element={<HomePage />} />

      {/* Admin Login Route */}
      <Route path="/login" element={<AdminLogin />} />

      {/* Protected Admin Dashboard & Management Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedAdminRoute>
            <AdminDashboard />
          </ProtectedAdminRoute>
        }
      />

      <Route
        path="/students"
        element={
          <ProtectedAdminRoute>
            <StudentManagement />
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/students/add"
        element={
          <ProtectedAdminRoute>
            <AddStudent key="add-student" />
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/students/edit/:id"
        element={
          <ProtectedAdminRoute>
            <AddStudent key="edit-student" />
          </ProtectedAdminRoute>
        }
      />

      <Route
        path="/trainers"
        element={
          <ProtectedAdminRoute>
            <TrainerManagement />
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/trainers/add"
        element={
          <ProtectedAdminRoute>
            <AddTrainer key="add-trainer" />
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/trainers/edit/:id"
        element={
          <ProtectedAdminRoute>
            <AddTrainer key="edit-trainer" />
          </ProtectedAdminRoute>
        }
      />

      {/* Redirect old /teachers links to /trainers */}
      <Route path="/teachers" element={<Navigate to="/trainers" replace />} />
      <Route path="/teachers/*" element={<Navigate to="/trainers" replace />} />

      <Route
        path="/courses"
        element={
          <ProtectedAdminRoute>
            <CourseManagement />
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/courses/add"
        element={
          <ProtectedAdminRoute>
            <AddCourse key="add-course" />
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/courses/edit/:id"
        element={
          <ProtectedAdminRoute>
            <AddCourse key="edit-course" />
          </ProtectedAdminRoute>
        }
      />

      <Route
        path="/attendance"
        element={
          <ProtectedAdminRoute>
            <AttendanceManagement />
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedAdminRoute>
            <Settings />
          </ProtectedAdminRoute>
        }
      />
    </Routes>
  );
}
