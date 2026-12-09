import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { StudentProvider } from './context/StudentProvider';
import { TrainerProvider } from './context/TrainerProvider';
import { CourseProvider } from './context/CourseProvider';
import { AttendanceProvider } from './context/AttendanceProvider';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import StudentManagement from './pages/StudentManagement';
import AddStudent from './pages/AddStudent';
import TrainerManagement from './pages/TrainerManagement';
import AddTrainer from './pages/AddTrainer';
import CourseManagement from './pages/CourseManagement';
import AddCourse from './pages/AddCourse';
import AttendanceManagement from './pages/AttendanceManagement';
import Settings from './pages/Settings';

/**
 * Root Application Component
 * Wraps the app in domain-specific Context Providers and sets up React Router routes.
 */
function App() {
  return (
    <StudentProvider>
      <TrainerProvider>
        <CourseProvider>
          <AttendanceProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<AdminLogin />} />
                <Route path="/login" element={<AdminLogin />} />
                <Route path="/dashboard" element={<AdminDashboard />} />
                <Route path="/students" element={<StudentManagement />} />
                <Route path="/students/add" element={<AddStudent key="add-student" />} />
                <Route path="/students/edit/:id" element={<AddStudent key="edit-student" />} />
                <Route path="/trainers" element={<TrainerManagement />} />
                <Route path="/trainers/add" element={<AddTrainer key="add-trainer" />} />
                <Route path="/trainers/edit/:id" element={<AddTrainer key="edit-trainer" />} />
                <Route path="/teachers" element={<Navigate to="/trainers" replace />} />
                <Route path="/teachers/*" element={<Navigate to="/trainers" replace />} />
                <Route path="/courses" element={<CourseManagement />} />
                <Route path="/courses/add" element={<AddCourse key="add-course" />} />
                <Route path="/courses/edit/:id" element={<AddCourse key="edit-course" />} />
                <Route path="/attendance" element={<AttendanceManagement />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </BrowserRouter>
          </AttendanceProvider>
        </CourseProvider>
      </TrainerProvider>
    </StudentProvider>
  );
}

export default App;
