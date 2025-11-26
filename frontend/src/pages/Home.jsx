import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import WeeklyPlanner from '../components/planner/WeeklyPlanner';
import WorkoutForm from '../components/workouts/WorkoutForm';
import { useWorkoutsContext } from '../hooks/useWorkoutsContext';
import { useAuthContext } from '../hooks/useAuthContext';

const Home = () => {
  const { workouts = [], dispatch } = useWorkoutsContext();
  const { user } = useAuthContext();
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const fetchWorkouts = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setFetchError(null);

    try {
      const response = await fetch('/api/workouts', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load workouts');
      }

      dispatch({ type: 'SET_WORKOUTS', payload: data });
    } catch (error) {
      console.error(error);
      setFetchError(error.message);
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (user) {
      fetchWorkouts();
    }
  }, [fetchWorkouts, user]);

  useEffect(() => {
    if (!user) {
      dispatch({ type: 'SET_WORKOUTS', payload: [] });
    }
  }, [dispatch, user]);

  const handleDeleteWorkout = async (workout) => {
    if (!user) return;

    const response = await fetch(`/api/workouts/${workout._id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${user.token}` },
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to delete workout');
    }

    dispatch({ type: 'DELETE_WORKOUT', payload: data });
    if (selectedWorkout?._id === workout._id) {
      setSelectedWorkout(null);
    }

    return data;
  };

  const handleToggleComplete = async (workout, nextState) => {
    if (!user) return;

    const response = await fetch(`/api/workouts/${workout._id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${user.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ isCompleted: nextState }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to update workout');
    }

    dispatch({ type: 'UPDATE_WORKOUT', payload: data });
    if (selectedWorkout?._id === workout._id) {
      setSelectedWorkout(data);
    }

    return data;
  };

  return (
    <div className="dashboard">
      <section className="dashboard__planner">
        <header className="section-heading">
          <div>
            <p className="eyebrow">Weekly overview</p>
            <h2>Plan your training week</h2>
            <p className="muted">
              Assign every workout to a day, keep track of progress, and stay accountable.
            </p>
          </div>
          <button type="button" className="ghost-button" onClick={fetchWorkouts} disabled={isLoading}>
            Refresh
          </button>
        </header>

        {fetchError && <div className="error-banner">{fetchError}</div>}

        <WeeklyPlanner
          workouts={workouts}
          selectedWorkoutId={selectedWorkout?._id}
          onSelectWorkout={setSelectedWorkout}
          onDeleteWorkout={handleDeleteWorkout}
          onToggleComplete={handleToggleComplete}
          isLoading={isLoading}
        />
      </section>

      <aside className="dashboard__form">
        <WorkoutForm selectedWorkout={selectedWorkout} setSelectedWorkout={setSelectedWorkout} />
      </aside>
    </div>
  );
};

export default Home;
