// Helper to get all trainer IDs assigned to a course as an array
export function getCourseTrainerIds(course) {
  if (!course) {
    return [];
  }
  if (Array.isArray(course.trainerIds) && course.trainerIds.length > 0) {
    return course.trainerIds;
  }
  if (course.trainerId) {
    return [course.trainerId];
  }
  return [];
}

// Helper to get all trainer names assigned to a course
export function getCourseTrainerNames(course, trainersList) {
  const trainerIds = getCourseTrainerIds(course);
  const names = [];

  for (let i = 0; i < trainerIds.length; i += 1) {
    const id = trainerIds[i];
    for (let j = 0; j < trainersList.length; j += 1) {
      if (trainersList[j].id === id) {
        names.push(trainersList[j].name);
        break;
      }
    }
  }

  return names;
}
