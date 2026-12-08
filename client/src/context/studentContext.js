import { createContext, useContext } from 'react';

export const StudentContext = createContext(null);

/**
 * Custom hook to access student records and actions from StudentContext.
 */
export function useStudents() {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudents must be used inside a StudentProvider');
  }
  return context;
}
