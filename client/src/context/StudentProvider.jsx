import { useCallback, useEffect, useState } from 'react';
import { StudentContext } from './studentContext';
import { useAuth } from './authContext';
import { apiRequest } from '../utils/api';

function generateNextStudentId(studentsList) {
  let maxNumber = 0;
  for (let i = 0; i < studentsList.length; i += 1) {
    const id = studentsList[i].id || studentsList[i].studentId || '';
    const match = /^LRN-2026-(\d+)$/.exec(id);
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  }
  return `LRN-2026-${String(maxNumber + 1).padStart(3, '0')}`;
}

/**
 * StudentProvider Component
 * Loads and manages student records from the backend MongoDB API (/api/students).
 */
export function StudentProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshStudents = useCallback(async () => {
    if (!isAuthenticated) {
      setStudents([]);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await apiRequest('/students');
      setStudents(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;

    async function loadStudents() {
      if (!isAuthenticated) {
        if (active) setStudents([]);
        return;
      }

      try {
        if (active) {
          setLoading(true);
          setError('');
        }
        const res = await apiRequest('/students');
        if (active) {
          setStudents(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load students.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadStudents();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const nextStudentId = generateNextStudentId(students);

  async function addStudent(formData) {
    const res = await apiRequest('/students', {
      method: 'POST',
      body: JSON.stringify(formData),
    });
    setStudents((prev) => [res.data, ...prev]);
    return res.data;
  }

  async function updateStudent(studentId, formData) {
    const res = await apiRequest(`/students/${encodeURIComponent(studentId)}`, {
      method: 'PUT',
      body: JSON.stringify(formData),
    });
    setStudents((prev) =>
      prev.map((student) => (student.id === studentId ? res.data : student))
    );
    return res.data;
  }

  async function deleteStudent(studentId) {
    await apiRequest(`/students/${encodeURIComponent(studentId)}`, {
      method: 'DELETE',
    });
    setStudents((prev) => prev.filter((student) => student.id !== studentId));
  }

  function markStudentsCourseRemoved(courseId, deletedCourseName) {
    setStudents((prev) =>
      prev.map((student) => {
        if (student.courseId !== courseId) {
          return student;
        }
        return {
          ...student,
          courseId: null,
          legacyCourseName: deletedCourseName || student.legacyCourseName || 'Removed Course',
          migrationStatus: 'Course Removed',
        };
      })
    );
  }

  return (
    <StudentContext.Provider
      value={{
        students,
        loading,
        error,
        nextStudentId,
        refreshStudents,
        addStudent,
        updateStudent,
        deleteStudent,
        markStudentsCourseRemoved,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
}
