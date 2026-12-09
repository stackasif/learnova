import { BrowserRouter } from 'react-router-dom';
import { StudentProvider } from './context/StudentProvider';
import { TrainerProvider } from './context/TrainerProvider';
import { CourseProvider } from './context/CourseProvider';
import { AttendanceProvider } from './context/AttendanceProvider';
import AppRoutes from './routes/AppRoutes';

// Root App component: wraps the entire app with Context Providers and Router
export default function App() {
  return (
    <StudentProvider>
      <TrainerProvider>
        <CourseProvider>
          <AttendanceProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </AttendanceProvider>
        </CourseProvider>
      </TrainerProvider>
    </StudentProvider>
  );
}
