import { Navigate, Route, Routes } from 'react-router-dom';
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

// All application routes grouped by module
export default function AppRoutes() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/" element={<AdminLogin />} />
      <Route path="/login" element={<AdminLogin />} />

      {/* Dashboard Route */}
      <Route path="/dashboard" element={<AdminDashboard />} />

      {/* Student Management Routes */}
      <Route path="/students" element={<StudentManagement />} />
      <Route path="/students/add" element={<AddStudent key="add-student" />} />
      <Route path="/students/edit/:id" element={<AddStudent key="edit-student" />} />

      {/* Trainer Management Routes */}
      <Route path="/trainers" element={<TrainerManagement />} />
      <Route path="/trainers/add" element={<AddTrainer key="add-trainer" />} />
      <Route path="/trainers/edit/:id" element={<AddTrainer key="edit-trainer" />} />

      {/* Redirect old /teachers links to /trainers */}
      <Route path="/teachers" element={<Navigate to="/trainers" replace />} />
      <Route path="/teachers/*" element={<Navigate to="/trainers" replace />} />

      {/* Course Management Routes */}
      <Route path="/courses" element={<CourseManagement />} />
      <Route path="/courses/add" element={<AddCourse key="add-course" />} />
      <Route path="/courses/edit/:id" element={<AddCourse key="edit-course" />} />

      {/* Attendance & Settings Routes */}
      <Route path="/attendance" element={<AttendanceManagement />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );
}
