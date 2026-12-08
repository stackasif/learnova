import { useEffect, useState } from 'react';
import { CourseContext } from './courseContext';

const STORAGE_KEY = 'learnova_courses';

const ICON_KEYS_BY_DEPT = {
  Technology: 'computer',
  Management: 'business',
  Science: 'science',
};

const INITIAL_COURSES = [
  {
    id: 'LRN-CRS-001',
    code: 'CS-101',
    name: 'Computer Science',
    department: 'Technology',
    duration: '3 Years',
    fee: 48000,
    description: 'Core computer science program covering algorithms, systems, and software engineering.',
    assignedTeacher: 'Amit Sharma',
    enrolledCount: 320,
    status: 'Active',
    iconKey: 'computer',
  },
  {
    id: 'LRN-CRS-002',
    code: 'BA-102',
    name: 'Business Administration',
    department: 'Management',
    duration: '3 Years',
    fee: 42000,
    description: 'Comprehensive business management, operations, and organizational strategy.',
    assignedTeacher: 'Rahul Singh',
    enrolledCount: 250,
    status: 'Active',
    iconKey: 'business',
  },
  {
    id: 'LRN-CRS-003',
    code: 'DA-201',
    name: 'Data Analytics',
    department: 'Technology',
    duration: '2 Years',
    fee: 52000,
    description: 'Applied statistics, data visualization, and predictive modeling.',
    assignedTeacher: 'Ankit Kumar',
    enrolledCount: 180,
    status: 'Active',
    iconKey: 'analytics',
  },
  {
    id: 'LRN-CRS-004',
    code: 'MTH-101',
    name: 'Mathematics',
    department: 'Science',
    duration: '3 Years',
    fee: 36000,
    description: 'Pure and applied mathematics including calculus, linear algebra, and discrete math.',
    assignedTeacher: 'Neha Verma',
    enrolledCount: 200,
    status: 'Active',
    iconKey: 'calculate',
  },
  {
    id: 'LRN-CRS-005',
    code: 'PHY-101',
    name: 'Physics',
    department: 'Science',
    duration: '3 Years',
    fee: 38000,
    description: 'Classical mechanics, electromagnetism, and modern quantum physics.',
    assignedTeacher: 'Priya Gupta',
    enrolledCount: 150,
    status: 'Inactive',
    iconKey: 'science',
  },
  {
    id: 'LRN-CRS-006',
    code: 'COM-105',
    name: 'Commerce',
    department: 'Management',
    duration: '3 Years',
    fee: 35000,
    description: 'Accounting, taxation, corporate finance, and business economics.',
    assignedTeacher: 'Sneha Patel',
    enrolledCount: 150,
    status: 'Active',
    iconKey: 'balance',
  },
];

function loadInitialCourses() {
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
 * Manages course records in React state and syncs them with browser localStorage.
 */
export function CourseProvider({ children }) {
  const [courses, setCourses] = useState(loadInitialCourses);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [courses]);

  const nextCourseId = generateNextCourseId(courses);

  const addCourse = (formData) => {
    const generatedId = generateNextCourseId(courses);
    const newCourse = {
      id: generatedId,
      code: formData.courseCode.trim().toUpperCase(),
      name: formData.courseName.trim(),
      department: formData.department,
      duration: formData.duration,
      fee: Number(formData.fee),
      description: formData.description.trim(),
      assignedTeacher: formData.assignedTeacher,
      enrolledCount: 0,
      status: formData.status === 'inactive' ? 'Inactive' : 'Active',
      iconKey: ICON_KEYS_BY_DEPT[formData.department] || 'book',
    };

    setCourses((prev) => [newCourse, ...prev]);
    return newCourse;
  };

  const updateCourse = (courseId, formData) => {
    let updatedRecord = null;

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
          duration: formData.duration,
          fee: Number(formData.fee),
          description: formData.description.trim(),
          assignedTeacher: formData.assignedTeacher,
          status: formData.status === 'inactive' ? 'Inactive' : 'Active',
        };
        return updatedRecord;
      })
    );

    return updatedRecord;
  };

  const deleteCourse = (courseId) => {
    setCourses((prev) => prev.filter((course) => course.id !== courseId));
  };

  return (
    <CourseContext.Provider
      value={{ courses, nextCourseId, addCourse, updateCourse, deleteCourse }}
    >
      {children}
    </CourseContext.Provider>
  );
}
