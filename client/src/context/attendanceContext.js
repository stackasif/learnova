import { createContext, useContext } from 'react';

export const AttendanceContext = createContext(null);

/**
 * Custom hook to access attendance records and actions from AttendanceContext.
 */
export function useAttendance() {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error('useAttendance must be used inside an AttendanceProvider');
  }
  return context;
}
