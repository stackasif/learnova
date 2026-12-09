import { useEffect, useState } from 'react';
import { TrainerContext } from './trainerContext';
import { INITIAL_TRAINERS, STORAGE_KEYS } from '../data/instituteData';

const AVATAR_STYLES = [
  'bg-dark-navy text-on-dark-navy',
  'bg-surface-muted text-on-surface border border-border',
  'bg-muted-gold text-on-muted-gold',
];

function loadInitialTrainers() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.trainers);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to default institute trainers if localStorage is unavailable or invalid
  }
  return INITIAL_TRAINERS;
}

function generateNextTrainerId(trainersList) {
  let maxNumber = 0;
  for (const trainer of trainersList) {
    const match = /^LRN-TRN-(\d+)$/.exec(trainer.id);
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  }
  return `LRN-TRN-${String(maxNumber + 1).padStart(3, '0')}`;
}

function getInitials(fullName) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatJoiningDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function normalizeDepartments(formData) {
  if (Array.isArray(formData.departments)) {
    return formData.departments;
  }
  if (formData.department) {
    return [formData.department];
  }
  return [];
}

/**
 * TrainerProvider Component
 * Manages trainer records in React state and syncs them with browser localStorage.
 */
export function TrainerProvider({ children }) {
  const [trainers, setTrainers] = useState(loadInitialTrainers);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.trainers, JSON.stringify(trainers));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [trainers]);

  const nextTrainerId = generateNextTrainerId(trainers);

  const addTrainer = (formData) => {
    const generatedId = generateNextTrainerId(trainers);
    const newTrainer = {
      id: generatedId,
      initials: getInitials(formData.fullName),
      name: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      dob: formData.dob,
      gender: formData.gender,
      departments: normalizeDepartments(formData),
      specialization: (formData.specialization || formData.subject || '').trim(),
      joiningDate: formData.joiningDate,
      date: formatJoiningDate(formData.joiningDate),
      status: formData.status === 'inactive' ? 'Inactive' : 'Active',
      avatarStyle: AVATAR_STYLES[trainers.length % AVATAR_STYLES.length],
    };

    setTrainers((prev) => [newTrainer, ...prev]);
    return newTrainer;
  };

  const updateTrainer = (trainerId, formData) => {
    let updatedRecord = null;

    setTrainers((prev) =>
      prev.map((trainer) => {
        if (trainer.id !== trainerId) {
          return trainer;
        }
        updatedRecord = {
          ...trainer,
          initials: getInitials(formData.fullName),
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          dob: formData.dob,
          gender: formData.gender,
          departments: normalizeDepartments(formData),
          specialization: (formData.specialization || formData.subject || '').trim(),
          joiningDate: formData.joiningDate,
          date: formatJoiningDate(formData.joiningDate),
          status: formData.status === 'inactive' ? 'Inactive' : 'Active',
        };
        return updatedRecord;
      })
    );

    return updatedRecord;
  };

  const deleteTrainer = (trainerId) => {
    setTrainers((prev) => prev.filter((trainer) => trainer.id !== trainerId));
  };

  return (
    <TrainerContext.Provider
      value={{ trainers, nextTrainerId, addTrainer, updateTrainer, deleteTrainer }}
    >
      {children}
    </TrainerContext.Provider>
  );
}
