import { useCallback, useEffect, useState } from 'react';
import { AttendanceContext } from './attendanceContext';
import { useAuth } from './authContext';
import { apiRequest } from '../utils/api';

/**
 * AttendanceProvider Component
 * Loads and saves immutable attendance snapshots via the backend API (/api/attendance).
 */
export function AttendanceProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshAttendance = useCallback(async () => {
    if (!isAuthenticated) {
      setAttendanceRecords([]);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await apiRequest('/attendance');
      setAttendanceRecords(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load attendance records.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;

    async function loadAttendance() {
      if (!isAuthenticated) {
        if (active) setAttendanceRecords([]);
        return;
      }

      try {
        if (active) {
          setLoading(true);
          setError('');
        }
        const res = await apiRequest('/attendance');
        if (active) {
          setAttendanceRecords(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load attendance records.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAttendance();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  async function markAttendanceForDate(date, entries) {
    const res = await apiRequest('/attendance/bulk', {
      method: 'POST',
      body: JSON.stringify({ date, entries }),
    });

    const savedList = Array.isArray(res.data) ? res.data : [];
    setAttendanceRecords((prev) => {
      const updated = [...prev];
      for (let i = 0; i < savedList.length; i += 1) {
        const saved = savedList[i];
        const existingIndex = updated.findIndex(
          (r) => r.studentId === saved.studentId && r.date === saved.date
        );
        if (existingIndex >= 0) {
          updated[existingIndex] = saved;
        } else {
          updated.unshift(saved);
        }
      }
      return updated;
    });

    return savedList;
  }

  async function updateAttendanceStatus(studentId, date, newStatus, recordId = null) {
    const endpointId = recordId || 'by-key';
    const res = await apiRequest(`/attendance/${encodeURIComponent(endpointId)}`, {
      method: 'PUT',
      body: JSON.stringify({ studentId, date, status: newStatus }),
    });

    setAttendanceRecords((prev) =>
      prev.map((record) =>
        record.studentId === studentId && record.date === date ? res.data : record
      )
    );

    return res.data;
  }

  return (
    <AttendanceContext.Provider
      value={{
        attendanceRecords,
        loading,
        error,
        refreshAttendance,
        markAttendanceForDate,
        updateAttendanceStatus,
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
}
