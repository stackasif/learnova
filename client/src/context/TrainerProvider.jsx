import { useCallback, useEffect, useState } from 'react';
import { TrainerContext } from './trainerContext';
import { useAuth } from './authContext';
import { apiRequest } from '../utils/api';

function generateNextTrainerId(trainersList) {
  let maxNumber = 0;
  for (let i = 0; i < trainersList.length; i += 1) {
    const id = trainersList[i].id || trainersList[i].trainerId || '';
    const match = /^LRN-TRN-(\d+)$/.exec(id);
    if (match) {
      const num = Number.parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  }
  return `LRN-TRN-${String(maxNumber + 1).padStart(3, '0')}`;
}

/**
 * TrainerProvider Component
 * Loads and manages trainer records from the backend MongoDB API (/api/trainers).
 */
export function TrainerProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshTrainers = useCallback(async () => {
    if (!isAuthenticated) {
      setTrainers([]);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await apiRequest('/trainers');
      setTrainers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load trainers.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;

    async function loadTrainers() {
      if (!isAuthenticated) {
        if (active) setTrainers([]);
        return;
      }

      try {
        if (active) {
          setLoading(true);
          setError('');
        }
        const res = await apiRequest('/trainers');
        if (active) {
          setTrainers(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load trainers.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTrainers();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const nextTrainerId = generateNextTrainerId(trainers);

  async function addTrainer(formData) {
    const res = await apiRequest('/trainers', {
      method: 'POST',
      body: JSON.stringify(formData),
    });
    setTrainers((prev) => [res.data, ...prev]);
    return res.data;
  }

  async function updateTrainer(trainerId, formData) {
    const res = await apiRequest(`/trainers/${encodeURIComponent(trainerId)}`, {
      method: 'PUT',
      body: JSON.stringify(formData),
    });
    setTrainers((prev) =>
      prev.map((trainer) => (trainer.id === trainerId ? res.data : trainer))
    );
    return res.data;
  }

  async function deleteTrainer(trainerId) {
    await apiRequest(`/trainers/${encodeURIComponent(trainerId)}`, {
      method: 'DELETE',
    });
    setTrainers((prev) => prev.filter((trainer) => trainer.id !== trainerId));
  }

  return (
    <TrainerContext.Provider
      value={{
        trainers,
        loading,
        error,
        nextTrainerId,
        refreshTrainers,
        addTrainer,
        updateTrainer,
        deleteTrainer,
      }}
    >
      {children}
    </TrainerContext.Provider>
  );
}
