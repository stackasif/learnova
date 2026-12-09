import { useEffect, useState } from 'react';
import { CourseContext } from './courseContext';
import { DEPARTMENTS, INITIAL_COURSES, STORAGE_KEYS } from '../data/instituteData';
import { getCourseTrainerIds } from '../utils/courseHelpers';

const ICON_KEYS_BY_DEPT = {
  'Web Development': 'computer',
  'Data & AI': 'analytics',
  Programming: 'calculate',
  'Business & Training': 'business',
};

function loadInitialCourses() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.courses);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to default 23 institute courses if localStorage is unavailable or invalid
  }
  return INITIAL_COURSES;
}

function generateNextCourseId(coursesList) {
  let maxNumber = 0;
  for (const course of coursesList) {
    const match = /^LRN-CRS-(\d+)$/.exec(course.id);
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
 * Manages the 23+ institute courses in React state and syncs with browser localStorage.
 * Supports unassigned trainers (trainerId: null) and exposes central departments.
 */
export function CourseProvider({ children }) {
  const [courses, setCourses] = useState(loadInitialCourses);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.courses, JSON.stringify(courses));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [courses]);

  const nextCourseId = generateNextCourseId(courses);

  const addCourse = (formData) => {
    const generatedId = generateNextCourseId(courses);
    const nextTrainerIds = Array.isArray(formData.trainerIds)
      ? formData.trainerIds.filter(Boolean)
      : formData.trainerId
        ? [formData.trainerId]
        : [];
    const newCourse = {
      id: generatedId,
      code: formData.courseCode.trim().toUpperCase(),
      name: formData.courseName.trim(),
      department: formData.department,
      trainerId: nextTrainerIds[0] || null,
      trainerIds: nextTrainerIds,
      duration: formData.duration,
      fee: Number(formData.fee),
      description: formData.description.trim(),
      status: formData.status === 'inactive' ? 'Inactive' : 'Active',
      iconKey: ICON_KEYS_BY_DEPT[formData.department] || 'book',
    };

    setCourses((prev) => [newCourse, ...prev]);
    return newCourse;
  };

  const updateCourse = (courseId, formData) => {
    let updatedRecord = null;
    const nextTrainerIds = Array.isArray(formData.trainerIds)
      ? formData.trainerIds.filter(Boolean)
      : formData.trainerId
        ? [formData.trainerId]
        : [];

    setCourses((prev) =>
      prev.map((course) => {
        if (course.id !== courseId) {
          return course;
        }
        updatedRecord = {
          ...course,
          code: formData.courseCode.trim().toUpperCase(),
          name: formData.courseName.trim(),
          department: formData.department,
          trainerId: nextTrainerIds[0] || null,
          trainerIds: nextTrainerIds,
          duration: formData.duration,
          fee: Number(formData.fee),
          description: formData.description.trim(),
          status: formData.status === 'inactive' ? 'Inactive' : 'Active',
          iconKey: ICON_KEYS_BY_DEPT[formData.department] || course.iconKey || 'book',
        };
        return updatedRecord;
      })
    );

    return updatedRecord;
  };

  const deleteCourse = (courseId) => {
    const target = courses.find((course) => course.id === courseId) || null;
    setCourses((prev) => prev.filter((course) => course.id !== courseId));
    return target;
  };

  /**
   * Syncs which courses are assigned to a given trainer without removing co-trainers.
   */
  const assignTrainerToCourses = (trainerId, selectedCourseIds) => {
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
  };

  return (
    <CourseContext.Provider
      value={{
        courses,
        departments: DEPARTMENTS,
        nextCourseId,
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
