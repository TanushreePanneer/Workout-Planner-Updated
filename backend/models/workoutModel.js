const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const daysOfWeek = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const workoutSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    reps: {
      type: Number,
      required: true,
      min: 1,
    },
    load: {
      type: Number,
      required: true,
      min: 1,
    },
    dayOfWeek: {
      type: String,
      enum: daysOfWeek,
      required: true,
      default: 'Monday',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
    },
    user_id: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const Workout = mongoose.model('Workout', workoutSchema);
module.exports = Workout;