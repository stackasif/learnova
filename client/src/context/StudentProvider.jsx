import { useEffect, useState } from 'react';
import { StudentContext } from './studentContext';
import { INITIAL_STUDENTS, STORAGE_KEYS } from '../data/instituteData';

const AVATAR_STYLES = [
  'bg-dark-navy text-on-dark-navy',
  'bg-surface-muted text-on-surface border border-border',
  'bg-muted-gold text-on-muted-gold',
];

function loadInitialStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.students);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to default institute student records if localStorage is unavailable or invalid
  }
  return INITIAL_STUDENTS;
}

function generateNextStudentId(studentsList) {
  let maxNumber = 0;
  for (const student of studentsList) {
    const match = /^LRN-2026-(\d+)$/.exec(student.id);
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  }
  return `LRN-2026-${String(maxNumber + 1).padStart(3, '0')}`;
}

function getInitials(fullName) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatEnrollmentDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

/**
 * StudentProvider Component
 * Manages student records using `courseId` as the primary course relationship,
 * preserving legacy/review statuses and syncing with browser localStorage.
 */
export function StudentProvider({ children }) {
  const [students, setStudents] = useState(loadInitialStudents);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(students));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [students]);

  const nextStudentId = generateNextStudentId(students);

  const addStudent = (formData) => {
    const generatedId = generateNextStudentId(students);
    const newStudent = {
      id: generatedId,
      initials: getInitials(formData.fullName),
      name: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      dob: formData.dob,
      gender: formData.gender,
      courseId: formData.courseId || null,
      legacyCourseName: null,
      migrationStatus: null,
      enrollmentDate: formData.enrollmentDate,
      date: formatEnrollmentDate(formData.enrollmentDate),
      status: formData.status === 'inactive' ? 'Inactive' : 'Active',
      avatarStyle: AVATAR_STYLES[students.length % AVATAR_STYLES.length],
    };

    setStudents((prev) => [newStudent, ...prev]);
    return newStudent;
  };

  const updateStudent = (studentId, formData) => {
    let updatedRecord = null;

    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) {
          return student;
        }
        const resolvedCourseId =
          formData.courseId !== undefined ? formData.courseId || null : student.courseId || null;

        updatedRecord = {
          ...student,
          initials: getInitials(formData.fullName),
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          dob: formData.dob,
          gender: formData.gender,
          courseId: resolvedCourseId,
          legacyCourseName: resolvedCourseId ? null : student.legacyCourseName ?? null,
          migrationStatus: resolvedCourseId ? null : student.migrationStatus ?? null,
          enrollmentDate: formData.enrollmentDate,
          date: formatEnrollmentDate(formData.enrollmentDate),
          status: formData.status === 'inactive' ? 'Inactive' : 'Active',
        };
        return updatedRecord;
      })
    );

    return updatedRecord;
  };

  const deleteStudent = (studentId) => {
    setStudents((prev) => prev.filter((student) => student.id !== studentId));
  };

  /**
   * Preserves enrolled students when a course is deleted by marking them for review
   * instead of silently deleting their enrollment history.
   */
  const markStudentsCourseRemoved = (courseId, deletedCourseName) => {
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
  };

  return (
    <StudentContext.Provider
      value={{
        students,
        nextStudentId,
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
