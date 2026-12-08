import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StudentProvider } from './context/StudentProvider';
import { TeacherProvider } from './context/TeacherProvider';
import { CourseProvider } from './context/CourseProvider';
import { AttendanceProvider } from './context/AttendanceProvider';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import StudentManagement from './pages/StudentManagement';
import AddStudent from './pages/AddStudent';
import TeacherManagement from './pages/TeacherManagement';
import AddTeacher from './pages/AddTeacher';
import CourseManagement from './pages/CourseManagement';
import AddCourse from './pages/AddCourse';
import AttendanceManagement from './pages/AttendanceManagement';

/**
 * Root Application Component
 * Wraps the app in domain-specific Context Providers and sets up React Router routes.
 */
function App() {
  return (
    <StudentProvider>
      <TeacherProvider>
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
                <Route path="/teachers" element={<TeacherManagement />} />
                <Route path="/teachers/add" element={<AddTeacher key="add-teacher" />} />
                <Route path="/teachers/edit/:id" element={<AddTeacher key="edit-teacher" />} />
                <Route path="/courses" element={<CourseManagement />} />
                <Route path="/courses/add" element={<AddCourse key="add-course" />} />
                <Route path="/courses/edit/:id" element={<AddCourse key="edit-course" />} />
                <Route path="/attendance" element={<AttendanceManagement />} />
              </Routes>
            </BrowserRouter>
          </AttendanceProvider>
        </CourseProvider>
      </TeacherProvider>
    </StudentProvider>
  );
}

export default App;
