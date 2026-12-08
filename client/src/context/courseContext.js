import { createContext, useContext } from 'react';

export const CourseContext = createContext(null);

/**
 * Custom hook to access course records and actions from CourseContext.
 */
export function useCourses() {
  const context = useContext(CourseContext);
  if (!context) {
    throw new Error('useCourses must be used inside a CourseProvider');
  }
  return context;
}
