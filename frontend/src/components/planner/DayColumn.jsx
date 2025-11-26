import EmptyState from '../common/EmptyState';
import WorkoutCard from '../workouts/WorkoutCard';

const DayColumn = ({ day, workouts, onEdit, onDelete, onToggleComplete, selectedWorkoutId }) => {
  const completedCount = workouts.filter((workout) => workout.isCompleted).length;

  const countLabel = workouts.length ? `${completedCount}/${workouts.length} done` : '0 planned';

  return (
    <section className="day-column">
      <header className="day-column__header">
        <h3>{day}</h3>
        <span className="day-column__count">{countLabel}</span>
      </header>

      <div className="day-column__body">
        {workouts.length === 0 ? (
          <EmptyState
            title={`No workouts yet for ${day}`}
            description="Add a workout to stay consistent."
          />
        ) : (
          workouts.map((workout) => (
            <WorkoutCard
              key={workout._id}
              workout={workout}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleComplete={onToggleComplete}
              isSelected={selectedWorkoutId === workout._id}
            />
          ))
        )}
      </div>
    </section>
  );
};

export default DayColumn;

