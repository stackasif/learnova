import { createContext, useContext } from 'react';

export const TrainerContext = createContext(null);

/**
 * Custom hook to access trainer records and actions from TrainerContext.
 */
export function useTrainers() {
  const context = useContext(TrainerContext);
  if (!context) {
    throw new Error('useTrainers must be used inside a TrainerProvider');
  }
  return context;
}
