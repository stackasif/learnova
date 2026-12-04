import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import StudentManagement from './pages/StudentManagement';
import AddStudent from './pages/AddStudent';
import TeacherManagement from './pages/TeacherManagement';
import CourseManagement from './pages/CourseManagement';

/**
 * Root Application Component
 * Sets up client-side routing with React Router DOM.
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AdminLogin />} />
        <Route path="/login" element={<AdminLogin />} />
        <Route path="/dashboard" element={<AdminDashboard />} />
        <Route path="/students" element={<StudentManagement />} />
        <Route path="/students/add" element={<AddStudent />} />
        <Route path="/teachers" element={<TeacherManagement />} />
        <Route path="/courses" element={<CourseManagement />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
