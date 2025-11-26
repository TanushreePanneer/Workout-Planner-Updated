import { useMemo } from 'react';
import toast from 'react-hot-toast';

import { DAYS } from '../../constants/days';
import DayColumn from './DayColumn';
import Loader from '../common/Loader';

const WeeklyPlanner = ({
  workouts = [],
  selectedWorkoutId,
  onSelectWorkout,
  onDeleteWorkout = async () => {},
  onToggleComplete = async () => {},
  isLoading,
}) => {
  const workoutsByDay = useMemo(() => {
    const groups = DAYS.reduce((acc, day) => {
      acc[day] = [];
      return acc;
    }, {});

    workouts.forEach((workout) => {
      if (groups[workout.dayOfWeek]) {
        groups[workout.dayOfWeek].push(workout);
      } else {
        groups['Monday'].push(workout);
      }
    });

    Object.keys(groups).forEach((key) => {
      groups[key].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    });

    return groups;
  }, [workouts]);

  const handleDelete = async (workout) => {
    const confirmed = window.confirm(`Delete ${workout.title} from ${workout.dayOfWeek}?`);
    if (!confirmed) return;

    try {
      await onDeleteWorkout(workout);
      toast.success('Workout removed');
    } catch (error) {
      toast.error(error.message || 'Unable to delete workout');
    }
  };

  const handleToggleComplete = async (workout, nextState) => {
    try {
      await onToggleComplete(workout, nextState);
      toast.success(nextState ? 'Workout completed!' : 'Workout marked incomplete');
    } catch (error) {
      toast.error(error.message || 'Unable to update workout');
    }
  };

  if (isLoading) {
    return (
      <div className="weekly-planner__loading">
        <Loader label="Loading your workouts..." />
      </div>
    );
  }

  return (
    <div className="weekly-planner">
      {DAYS.map((day) => (
        <DayColumn
          key={day}
          day={day}
          workouts={workoutsByDay[day]}
          onEdit={onSelectWorkout}
          onDelete={handleDelete}
          onToggleComplete={handleToggleComplete}
          selectedWorkoutId={selectedWorkoutId}
        />
      ))}
    </div>
  );
};

export default WeeklyPlanner;

