import { useEffect, useState } from 'react';
import { AttendanceContext } from './attendanceContext';
import { INITIAL_ATTENDANCE, STORAGE_KEYS } from '../data/instituteData';

function loadInitialAttendance() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.attendance);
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
 * Stores immutable attendance snapshots (student, course, department, trainer)
 * per studentId + date and syncs with browser localStorage.
 */
export function AttendanceProvider({ children }) {
  const [attendanceRecords, setAttendanceRecords] = useState(loadInitialAttendance);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.attendance, JSON.stringify(attendanceRecords));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [attendanceRecords]);

  /**
   * Saves or updates attendance snapshots for multiple students on a given date,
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
          courseId: entry.courseId ?? null,
          courseName: entry.courseName || entry.course || 'Not Assigned',
          department: entry.department || 'Unassigned',
          trainerId: entry.trainerId ?? null,
          trainerName: entry.trainerName || 'Not Assigned Yet',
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
   * Updates only the attendance status of a single student for a specific date,
   * preserving their historical course/department/trainer snapshots.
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
