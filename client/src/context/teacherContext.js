import { createContext, useContext } from 'react';

export const TeacherContext = createContext(null);

/**
 * Custom hook to access teacher records and actions from TeacherContext.
 */
export function useTeachers() {
  const context = useContext(TeacherContext);
  if (!context) {
    throw new Error('useTeachers must be used inside a TeacherProvider');
  }
  return context;
}
