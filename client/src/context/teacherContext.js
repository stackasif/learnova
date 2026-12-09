import { TrainerContext, useTrainers } from './trainerContext';

// Compatibility bridge for existing Teacher consumers until Step 5 updates Dashboard.
export const TeacherContext = TrainerContext;

/**
 * Compatibility hook that maps TrainerContext fields to legacy Teacher names.
 */
export function useTeachers() {
  const ctx = useTrainers();
  return {
    ...ctx,
    teachers: ctx.trainers,
    nextTeacherId: ctx.nextTrainerId,
    addTeacher: ctx.addTrainer,
    updateTeacher: ctx.updateTrainer,
    deleteTeacher: ctx.deleteTrainer,
  };
}
