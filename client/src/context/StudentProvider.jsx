import { useEffect, useState } from 'react';
import { StudentContext } from './studentContext';

const STORAGE_KEY = 'learnova_students';

const COURSE_LABELS = {
  cs: 'Computer Science',
  ba: 'Business Administration',
  da: 'Data Analytics',
  math: 'Mathematics',
  me: 'Mechanical Engineering',
};

const AVATAR_STYLES = [
  'bg-dark-navy text-on-dark-navy',
  'bg-surface-muted text-on-surface border border-border',
  'bg-muted-gold text-on-muted-gold',
];

const INITIAL_STUDENTS = [
  {
    initials: 'AM',
    name: 'Aarav Mehta',
    id: 'LRN-2026-001',
    course: 'Computer Science',
    email: 'aarav.mehta@learnova.edu',
    phone: '+91 98765 43210',
    dob: '2005-04-12',
    gender: 'male',
    enrollmentDate: '2026-01-15',
    date: 'Jan 15, 2026',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    initials: 'PS',
    name: 'Priya Sharma',
    id: 'LRN-2026-002',
    course: 'Business Administration',
    email: 'priya.sharma@learnova.edu',
    phone: '+91 98765 43211',
    dob: '2005-08-21',
    gender: 'female',
    enrollmentDate: '2026-02-03',
    date: 'Feb 03, 2026',
    status: 'Active',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
  {
    initials: 'RV',
    name: 'Rahul Verma',
    id: 'LRN-2026-003',
    course: 'Data Analytics',
    email: 'rahul.verma@learnova.edu',
    phone: '+91 98765 43212',
    dob: '2004-11-05',
    gender: 'male',
    enrollmentDate: '2026-02-18',
    date: 'Feb 18, 2026',
    status: 'Inactive',
    avatarStyle: 'bg-muted-gold text-on-muted-gold',
  },
  {
    initials: 'AS',
    name: 'Ananya Singh',
    id: 'LRN-2026-004',
    course: 'Computer Science',
    email: 'ananya.singh@learnova.edu',
    phone: '+91 98765 43213',
    dob: '2005-02-14',
    gender: 'female',
    enrollmentDate: '2026-03-10',
    date: 'Mar 10, 2026',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    initials: 'RG',
    name: 'Rohan Gupta',
    id: 'LRN-2026-005',
    course: 'Mathematics',
    email: 'rohan.gupta@learnova.edu',
    phone: '+91 98765 43214',
    dob: '2004-09-30',
    gender: 'male',
    enrollmentDate: '2026-04-04',
    date: 'Apr 04, 2026',
    status: 'Inactive',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
  {
    initials: 'SP',
    name: 'Sneha Patel',
    id: 'LRN-2026-006',
    course: 'Business Administration',
    email: 'sneha.patel@learnova.edu',
    phone: '+91 98765 43215',
    dob: '2005-06-18',
    gender: 'female',
    enrollmentDate: '2026-05-22',
    date: 'May 22, 2026',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
];

function loadInitialStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to default dummy records if localStorage is unavailable or invalid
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
 * Manages student records in React state and syncs them with browser localStorage.
 */
export function StudentProvider({ children }) {
  const [students, setStudents] = useState(loadInitialStudents);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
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
      course: COURSE_LABELS[formData.course] || formData.course,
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
        updatedRecord = {
          ...student,
          initials: getInitials(formData.fullName),
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          dob: formData.dob,
          gender: formData.gender,
          course: COURSE_LABELS[formData.course] || formData.course,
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

  return (
    <StudentContext.Provider
      value={{ students, nextStudentId, addStudent, updateStudent, deleteStudent }}
    >
      {children}
    </StudentContext.Provider>
  );
}
