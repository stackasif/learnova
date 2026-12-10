import { useCallback, useEffect, useState } from 'react';
import { CourseContext } from './courseContext';
import { useAuth } from './authContext';
import { DEPARTMENTS } from '../data/instituteData';
import { getCourseTrainerIds } from '../utils/courseHelpers';
import { apiRequest } from '../utils/api';

function generateNextCourseId(coursesList) {
  let maxNumber = 0;
  for (let i = 0; i < coursesList.length; i += 1) {
    const id = coursesList[i].id || coursesList[i].courseId || '';
    const match = /^LRN-CRS-(\d+)$/.exec(id);
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  }
  return `LRN-CRS-${String(maxNumber + 1).padStart(3, '0')}`;
}

/**
 * CourseProvider Component
 * Loads and manages courses from the backend MongoDB API (/api/courses).
 */
export function CourseProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshCourses = useCallback(async () => {
    if (!isAuthenticated) {
      setCourses([]);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await apiRequest('/courses');
      setCourses(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;

    async function loadCourses() {
      if (!isAuthenticated) {
        if (active) setCourses([]);
        return;
      }

      try {
        if (active) {
          setLoading(true);
          setError('');
        }
        const res = await apiRequest('/courses');
        if (active) {
          setCourses(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load courses.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCourses();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const nextCourseId = generateNextCourseId(courses);

  async function addCourse(formData) {
    const res = await apiRequest('/courses', {
      method: 'POST',
      body: JSON.stringify(formData),
    });
    setCourses((prev) => [res.data, ...prev]);
    return res.data;
  }

  async function updateCourse(courseId, formData) {
    const res = await apiRequest(`/courses/${encodeURIComponent(courseId)}`, {
      method: 'PUT',
      body: JSON.stringify(formData),
    });
    setCourses((prev) =>
      prev.map((course) => (course.id === courseId ? res.data : course))
    );
    return res.data;
  }

  async function deleteCourse(courseId) {
    const res = await apiRequest(`/courses/${encodeURIComponent(courseId)}`, {
      method: 'DELETE',
    });
    setCourses((prev) => prev.filter((course) => course.id !== courseId));
    return res.data?.deletedCourse || null;
  }

  // Syncs course assignments for a trainer in MongoDB and local state
  async function assignTrainerToCourses(trainerId, selectedCourseIds) {
    await apiRequest(`/trainers/${encodeURIComponent(trainerId)}`, {
      method: 'PUT',
      body: JSON.stringify({ assignedCourseIds: selectedCourseIds }),
    });

    const selectedSet = new Set(selectedCourseIds);
    setCourses((prev) =>
      prev.map((course) => {
        const currentIds = getCourseTrainerIds(course);
        const isSelected = selectedSet.has(course.id);

        if (isSelected && !currentIds.includes(trainerId)) {
          const nextIds = [...currentIds, trainerId];
          return { ...course, trainerId: nextIds[0] || null, trainerIds: nextIds };
        }
        if (!isSelected && currentIds.includes(trainerId)) {
          const nextIds = currentIds.filter((id) => id !== trainerId);
          return { ...course, trainerId: nextIds[0] || null, trainerIds: nextIds };
        }
        return course;
      })
    );
  }

  return (
    <CourseContext.Provider
      value={{
        courses,
        departments: DEPARTMENTS,
        loading,
        error,
        nextCourseId,
        refreshCourses,
        addCourse,
        updateCourse,
        deleteCourse,
        assignTrainerToCourses,
      }}
    >
      {children}
    </CourseContext.Provider>
  );
}
