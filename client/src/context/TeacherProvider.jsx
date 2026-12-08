import { useEffect, useState } from 'react';
import { TeacherContext } from './teacherContext';

const STORAGE_KEY = 'learnova_teachers';

const DEPARTMENT_LABELS = {
  cs: 'Computer Science',
  math: 'Mathematics',
  commerce: 'Commerce',
  physics: 'Physics',
};

const AVATAR_STYLES = [
  'bg-dark-navy text-on-dark-navy',
  'bg-surface-muted text-on-surface border border-border',
  'bg-muted-gold text-on-muted-gold',
];

const INITIAL_TEACHERS = [
  {
    initials: 'AS',
    name: 'Amit Sharma',
    id: 'LRN-TCH-001',
    department: 'Computer Science',
    subject: 'Data Structures & Algorithms',
    email: 'amit.sharma@learnova.edu',
    phone: '+91 98111 22334',
    dob: '1988-05-14',
    gender: 'male',
    joiningDate: '2022-08-12',
    date: 'Aug 12, 2022',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    initials: 'NV',
    name: 'Neha Verma',
    id: 'LRN-TCH-002',
    department: 'Mathematics',
    subject: 'Linear Algebra & Calculus',
    email: 'neha.verma@learnova.edu',
    phone: '+91 98111 22335',
    dob: '1990-09-22',
    gender: 'female',
    joiningDate: '2023-01-19',
    date: 'Jan 19, 2023',
    status: 'Active',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
  {
    initials: 'RS',
    name: 'Rahul Singh',
    id: 'LRN-TCH-003',
    department: 'Commerce',
    subject: 'Financial Accounting',
    email: 'rahul.singh@learnova.edu',
    phone: '+91 98111 22336',
    dob: '1986-03-11',
    gender: 'male',
    joiningDate: '2023-06-05',
    date: 'Jun 05, 2023',
    status: 'Inactive',
    avatarStyle: 'bg-muted-gold text-on-muted-gold',
  },
  {
    initials: 'PG',
    name: 'Priya Gupta',
    id: 'LRN-TCH-004',
    department: 'Physics',
    subject: 'Quantum Mechanics',
    email: 'priya.gupta@learnova.edu',
    phone: '+91 98111 22337',
    dob: '1991-11-08',
    gender: 'female',
    joiningDate: '2023-11-14',
    date: 'Nov 14, 2023',
    status: 'Active',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    initials: 'AK',
    name: 'Ankit Kumar',
    id: 'LRN-TCH-005',
    department: 'Computer Science',
    subject: 'Web & Cloud Engineering',
    email: 'ankit.kumar@learnova.edu',
    phone: '+91 98111 22338',
    dob: '1989-07-19',
    gender: 'male',
    joiningDate: '2024-03-02',
    date: 'Mar 02, 2024',
    status: 'Active',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
  {
    initials: 'SP',
    name: 'Sneha Patel',
    id: 'LRN-TCH-006',
    department: 'Mathematics',
    subject: 'Probability & Statistics',
    email: 'sneha.patel@learnova.edu',
    phone: '+91 98111 22339',
    dob: '1992-02-27',
    gender: 'female',
    joiningDate: '2024-09-21',
    date: 'Sep 21, 2024',
    status: 'Inactive',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
];

function loadInitialTeachers() {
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
  return INITIAL_TEACHERS;
}

function generateNextTeacherId(teachersList) {
  let maxNumber = 0;
  for (const teacher of teachersList) {
    const match = /^LRN-TCH-(\d+)$/.exec(teacher.id);
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  }
  return `LRN-TCH-${String(maxNumber + 1).padStart(3, '0')}`;
}

function getInitials(fullName) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatJoiningDate(isoDate) {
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
 * TeacherProvider Component
 * Manages teacher records in React state and syncs them with browser localStorage.
 */
export function TeacherProvider({ children }) {
  const [teachers, setTeachers] = useState(loadInitialTeachers);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(teachers));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [teachers]);

  const nextTeacherId = generateNextTeacherId(teachers);

  const addTeacher = (formData) => {
    const generatedId = generateNextTeacherId(teachers);
    const newTeacher = {
      id: generatedId,
      initials: getInitials(formData.fullName),
      name: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      dob: formData.dob,
      gender: formData.gender,
      department: DEPARTMENT_LABELS[formData.department] || formData.department,
      subject: formData.subject.trim(),
      joiningDate: formData.joiningDate,
      date: formatJoiningDate(formData.joiningDate),
      status: formData.status === 'inactive' ? 'Inactive' : 'Active',
      avatarStyle: AVATAR_STYLES[teachers.length % AVATAR_STYLES.length],
    };

    setTeachers((prev) => [newTeacher, ...prev]);
    return newTeacher;
  };

  const updateTeacher = (teacherId, formData) => {
    let updatedRecord = null;

    setTeachers((prev) =>
      prev.map((teacher) => {
        if (teacher.id !== teacherId) {
          return teacher;
        }
        updatedRecord = {
          ...teacher,
          initials: getInitials(formData.fullName),
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          dob: formData.dob,
          gender: formData.gender,
          department: DEPARTMENT_LABELS[formData.department] || formData.department,
          subject: formData.subject.trim(),
          joiningDate: formData.joiningDate,
          date: formatJoiningDate(formData.joiningDate),
          status: formData.status === 'inactive' ? 'Inactive' : 'Active',
        };
        return updatedRecord;
      })
    );

    return updatedRecord;
  };

  const deleteTeacher = (teacherId) => {
    setTeachers((prev) => prev.filter((teacher) => teacher.id !== teacherId));
  };

  return (
    <TeacherContext.Provider
      value={{ teachers, nextTeacherId, addTeacher, updateTeacher, deleteTeacher }}
    >
      {children}
    </TeacherContext.Provider>
  );
}
