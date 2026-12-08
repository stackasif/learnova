import { useEffect, useState } from 'react';
import { AttendanceContext } from './attendanceContext';

const STORAGE_KEY = 'learnova_attendance';

const INITIAL_ATTENDANCE = [
  {
    studentId: 'LRN-2026-001',
    studentName: 'Aarav Mehta',
    course: 'Computer Science',
    date: '2026-12-07',
    status: 'Present',
    initials: 'AM',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    studentId: 'LRN-2026-002',
    studentName: 'Priya Sharma',
    course: 'Business Administration',
    date: '2026-12-07',
    status: 'Present',
    initials: 'PS',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
  {
    studentId: 'LRN-2026-003',
    studentName: 'Rahul Verma',
    course: 'Data Analytics',
    date: '2026-12-07',
    status: 'Absent',
    initials: 'RV',
    avatarStyle: 'bg-muted-gold text-on-muted-gold',
  },
  {
    studentId: 'LRN-2026-004',
    studentName: 'Ananya Singh',
    course: 'Computer Science',
    date: '2026-12-07',
    status: 'Late',
    initials: 'AS',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
  {
    studentId: 'LRN-2026-005',
    studentName: 'Rohan Gupta',
    course: 'Mathematics',
    date: '2026-12-07',
    status: 'Present',
    initials: 'RG',
    avatarStyle: 'bg-surface-muted text-on-surface border border-border',
  },
  {
    studentId: 'LRN-2026-006',
    studentName: 'Sneha Patel',
    course: 'Business Administration',
    date: '2026-12-07',
    status: 'Present',
    initials: 'SP',
    avatarStyle: 'bg-dark-navy text-on-dark-navy',
  },
];

function loadInitialAttendance() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to initial attendance data if localStorage is unavailable or invalid
  }
  return INITIAL_ATTENDANCE;
}

/**
 * AttendanceProvider Component
 * Manages daily student attendance records in React state and syncs with localStorage.
 */
export function AttendanceProvider({ children }) {
  const [attendanceRecords, setAttendanceRecords] = useState(loadInitialAttendance);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(attendanceRecords));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [attendanceRecords]);

  /**
   * Saves or updates attendance for multiple students on a given date,
   * preventing duplicate records for the same studentId + date.
   */
  const markAttendanceForDate = (date, entries) => {
    setAttendanceRecords((prev) => {
      const updated = [...prev];

      for (const entry of entries) {
        const existingIndex = updated.findIndex(
          (record) => record.studentId === entry.studentId && record.date === date
        );

        const nextRecord = {
          studentId: entry.studentId,
          studentName: entry.studentName,
          course: entry.course,
          date,
          status: entry.status,
          initials: entry.initials,
          avatarStyle: entry.avatarStyle,
        };

        if (existingIndex >= 0) {
          updated[existingIndex] = nextRecord;
        } else {
          updated.unshift(nextRecord);
        }
      }

      return updated;
    });
  };

  /**
   * Updates the attendance status of a single student for a specific date.
   */
  const updateAttendanceStatus = (studentId, date, newStatus) => {
    setAttendanceRecords((prev) =>
      prev.map((record) =>
        record.studentId === studentId && record.date === date
          ? { ...record, status: newStatus }
          : record
      )
    );
  };

  return (
    <AttendanceContext.Provider
      value={{ attendanceRecords, markAttendanceForDate, updateAttendanceStatus }}
    >
      {children}
    </AttendanceContext.Provider>
  );
}
