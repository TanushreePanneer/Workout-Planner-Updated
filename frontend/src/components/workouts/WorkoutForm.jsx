import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import { DAYS } from '../../constants/days';
import { useWorkoutsContext } from '../../hooks/useWorkoutsContext';
import { useAuthContext } from '../../hooks/useAuthContext';

const getDefaultDay = () => {
  const jsDay = new Date().getDay(); // 0 (Sun) - 6 (Sat)
  if (jsDay === 0) return DAYS[6];
  return DAYS[jsDay - 1];
};

const WorkoutForm = ({ selectedWorkout, setSelectedWorkout }) => {
  const { dispatch } = useWorkoutsContext();
  const { user } = useAuthContext();

  const [title, setTitle] = useState('');
  const [load, setLoad] = useState('');
  const [reps, setReps] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState(getDefaultDay);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState(null);
  const [emptyFields, setEmptyFields] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const resetForm = useCallback(() => {
    setTitle('');
    setLoad('');
    setReps('');
    setDayOfWeek(getDefaultDay());
    setNotes('');
    setError(null);
    setEmptyFields([]);
    setIsEditing(false);
    setEditId(null);
    setIsCompleted(false);
  }, []);

  useEffect(() => {
    if (selectedWorkout) {
      setTitle(selectedWorkout.title);
      setLoad(selectedWorkout.load);
      setReps(selectedWorkout.reps);
      setDayOfWeek(selectedWorkout.dayOfWeek || getDefaultDay());
      setNotes(selectedWorkout.notes || '');
      setIsCompleted(Boolean(selectedWorkout.isCompleted));
      setEditId(selectedWorkout._id);
      setIsEditing(true);
    } else {
      resetForm();
    }
  }, [resetForm, selectedWorkout]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) return;
    setIsSubmitting(true);

    const payload = {
      title: title.trim(),
      load: Number(load),
      reps: Number(reps),
      dayOfWeek,
      notes: notes.trim(),
      isCompleted,
    };

    const url = isEditing ? `/api/workouts/${editId}` : '/api/workouts';
    const method = isEditing ? 'PATCH' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Unable to save workout');
        setEmptyFields(data.emptyFields || []);
        toast.error(data.error || 'Unable to save workout');
        return;
      }

      if (isEditing) {
        dispatch({ type: 'UPDATE_WORKOUT', payload: data });
        toast.success('Workout updated');
      } else {
        dispatch({ type: 'CREATE_WORKOUT', payload: data });
        toast.success('Workout created');
      }

      resetForm();
      setSelectedWorkout(null);
    } catch (err) {
      toast.error('Something went wrong. Please try again.');
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    resetForm();
    setSelectedWorkout(null);
  };

  return (
    <form className="workout-form" onSubmit={handleSubmit}>
      <header className="workout-form__header">
        <div>
          <p className="eyebrow">{isEditing ? 'Update workout' : 'Create workout'}</p>
          <h3>{isEditing ? 'Edit Workout' : 'Add a New Workout'}</h3>
        </div>
        {isEditing && (
          <button type="button" className="ghost-button" onClick={handleCancel}>
            Cancel
          </button>
        )}
      </header>

      <label htmlFor="workout-title">Exercise title</label>
      <input
        id="workout-title"
        type="text"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        className={emptyFields.includes('title') ? 'error' : ''}
        placeholder="e.g. Bench Press"
      />

      <div className="workout-form__grid">
        <div>
          <label htmlFor="workout-load">Load (kg)</label>
          <input
            id="workout-load"
            type="number"
            min="1"
            value={load}
            onChange={(event) => setLoad(event.target.value)}
            className={emptyFields.includes('load') ? 'error' : ''}
          />
        </div>
        <div>
          <label htmlFor="workout-reps">Reps</label>
          <input
            id="workout-reps"
            type="number"
            min="1"
            value={reps}
            onChange={(event) => setReps(event.target.value)}
            className={emptyFields.includes('reps') ? 'error' : ''}
          />
        </div>
      </div>

      <label htmlFor="workout-day">Day of week</label>
      <select
        id="workout-day"
        value={dayOfWeek}
        onChange={(event) => setDayOfWeek(event.target.value)}
        className={emptyFields.includes('dayOfWeek') ? 'error' : ''}
      >
        {DAYS.map((day) => (
          <option key={day} value={day}>
            {day}
          </option>
        ))}
      </select>

      <label htmlFor="workout-notes">
        Notes <span className="optional">(optional)</span>
      </label>
      <textarea
        id="workout-notes"
        rows="3"
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        placeholder="Add cues, tempo, or other reminders"
      />

      <label className="checkbox-field">
        <input
          type="checkbox"
          checked={isCompleted}
          onChange={(event) => setIsCompleted(event.target.checked)}
        />
        <span>Mark as completed</span>
      </label>

      <button type="submit" className="primary-button" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : isEditing ? 'Update Workout' : 'Add Workout'}
      </button>

      {error && <div className="error">{error}</div>}
    </form>
  );
};

export default WorkoutForm;
