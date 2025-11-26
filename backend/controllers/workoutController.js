const mongoose = require('mongoose');
const Workout = require('../models/workoutModel');

const VALID_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const ensureObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const normalizeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const normalizeDayOfWeek = (value) => {
  if (!value || typeof value !== 'string') return null;
  const normalized = value.trim().toLowerCase();
  return VALID_DAYS.find((day) => day.toLowerCase() === normalized) || null;
};

const parseBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    return ['true', '1', 'yes', 'on'].includes(value.trim().toLowerCase());
  }
  return Boolean(value);
};

const toResponseWorkout = (doc) => {
  const workout = doc.toObject();
  workout.dayOfWeek = normalizeDayOfWeek(workout.dayOfWeek) || 'Monday';
  workout.isCompleted = Boolean(workout.isCompleted);
  workout.completedAt = workout.isCompleted ? workout.completedAt : null;
  return workout;
};

// GET /api/workouts
const getWorkouts = async (req, res) => {
  try {
    const query = { user_id: req.user._id };
    const { day } = req.query;

    if (day) {
      const normalizedDay = normalizeDayOfWeek(day);
      if (!normalizedDay) {
        return res.status(400).json({ error: 'Invalid day parameter' });
      }
      query.dayOfWeek = normalizedDay;
    }

    const workouts = await Workout.find(query).sort({ createdAt: -1 });
    return res.status(200).json(workouts.map(toResponseWorkout));
  } catch (error) {
    console.error('Failed to fetch workouts', error);
    return res.status(500).json({ error: 'Unable to fetch workouts' });
  }
};

// GET /api/workouts/:id
const getWorkout = async (req, res) => {
  const { id } = req.params;
  if (!ensureObjectId(id)) {
    return res.status(400).json({ error: 'Invalid workout id' });
  }

  try {
    const workout = await Workout.findOne({
      _id: id,
      user_id: req.user._id,
    });

    if (!workout) {
      return res.status(404).json({ error: 'Workout not found' });
    }

    return res.status(200).json(toResponseWorkout(workout));
  } catch (error) {
    console.error('Failed to fetch workout', error);
    return res.status(500).json({ error: 'Unable to fetch workout' });
  }
};

// POST /api/workouts
const createWorkout = async (req, res) => {
  const { title, load, reps, dayOfWeek, notes, isCompleted } = req.body;
  const emptyFields = [];
  const validationErrors = [];

  const trimmedTitle = title?.trim();
  if (!trimmedTitle) {
    emptyFields.push('title');
  }

  if (load === undefined || load === null) {
    emptyFields.push('load');
  }

  if (reps === undefined || reps === null) {
    emptyFields.push('reps');
  }

  const normalizedDay = normalizeDayOfWeek(dayOfWeek);
  if (!normalizedDay) {
    emptyFields.push('dayOfWeek');
  }

  const normalizedLoad = normalizeNumber(load);
  if (normalizedLoad === null || normalizedLoad <= 0) {
    validationErrors.push({
      field: 'load',
      message: 'Load must be a positive number',
    });
    if (!emptyFields.includes('load')) emptyFields.push('load');
  }

  const normalizedReps = normalizeNumber(reps);
  if (normalizedReps === null || normalizedReps <= 0) {
    validationErrors.push({
      field: 'reps',
      message: 'Reps must be a positive number',
    });
    if (!emptyFields.includes('reps')) emptyFields.push('reps');
  }

  if (emptyFields.length) {
    return res
      .status(400)
      .json({ error: 'Please fill in all required fields', emptyFields });
  }

  if (validationErrors.length) {
    return res
      .status(400)
      .json({ error: 'Validation failed', emptyFields, details: validationErrors });
  }

  const sanitizedNotes = notes?.trim();
  const completedFlag = parseBoolean(isCompleted);

  try {
    const workout = await Workout.create({
      title: trimmedTitle,
      load: normalizedLoad,
      reps: normalizedReps,
      dayOfWeek: normalizedDay,
      notes: sanitizedNotes || undefined,
      isCompleted: completedFlag,
      completedAt: completedFlag ? new Date() : undefined,
      user_id: req.user._id,
    });

    return res.status(201).json(toResponseWorkout(workout));
  } catch (error) {
    console.error('Failed to create workout', error);
    return res.status(500).json({ error: 'Unable to create workout' });
  }
};

// DELETE /api/workouts/:id
const deleteWorkout = async (req, res) => {
  const { id } = req.params;

  if (!ensureObjectId(id)) {
    return res.status(400).json({ error: 'Invalid workout id' });
  }

  try {
    const workout = await Workout.findOneAndDelete({
      _id: id,
      user_id: req.user._id,
    });

    if (!workout) {
      return res.status(404).json({ error: 'Workout not found' });
    }

    return res.status(200).json(toResponseWorkout(workout));
  } catch (error) {
    console.error('Failed to delete workout', error);
    return res.status(500).json({ error: 'Unable to delete workout' });
  }
};

// PATCH /api/workouts/:id
const updateWorkout = async (req, res) => {
  const { id } = req.params;
  if (!ensureObjectId(id)) {
    return res.status(400).json({ error: 'Invalid workout id' });
  }

  const updates = {};
  const emptyFields = [];
  const validationErrors = [];

  if (req.body.title !== undefined) {
    const trimmedTitle = req.body.title.trim();
    if (!trimmedTitle) {
      emptyFields.push('title');
    } else {
      updates.title = trimmedTitle;
    }
  }

  if (req.body.load !== undefined) {
    const normalizedLoad = normalizeNumber(req.body.load);
    if (normalizedLoad === null || normalizedLoad <= 0) {
      validationErrors.push({
        field: 'load',
        message: 'Load must be a positive number',
      });
      emptyFields.push('load');
    } else {
      updates.load = normalizedLoad;
    }
  }

  if (req.body.reps !== undefined) {
    const normalizedReps = normalizeNumber(req.body.reps);
    if (normalizedReps === null || normalizedReps <= 0) {
      validationErrors.push({
        field: 'reps',
        message: 'Reps must be a positive number',
      });
      emptyFields.push('reps');
    } else {
      updates.reps = normalizedReps;
    }
  }

  if (req.body.dayOfWeek !== undefined) {
    const normalizedDay = normalizeDayOfWeek(req.body.dayOfWeek);
    if (!normalizedDay) {
      validationErrors.push({
        field: 'dayOfWeek',
        message: 'Day of week must be between Monday and Sunday',
      });
      emptyFields.push('dayOfWeek');
    } else {
      updates.dayOfWeek = normalizedDay;
    }
  }

  if (req.body.notes !== undefined) {
    const cleanedNotes = req.body.notes?.trim();
    updates.notes = cleanedNotes || undefined;
  }

  if (req.body.isCompleted !== undefined) {
    const completedFlag = parseBoolean(req.body.isCompleted);
    updates.isCompleted = completedFlag;
    updates.completedAt = completedFlag ? new Date() : null;
  }

  if (!Object.keys(updates).length && !validationErrors.length && !emptyFields.length) {
    return res.status(400).json({ error: 'No valid fields provided to update' });
  }

  if (emptyFields.length || validationErrors.length) {
    return res
      .status(400)
      .json({ error: 'Validation failed', emptyFields, details: validationErrors });
  }

  try {
    const workout = await Workout.findOneAndUpdate(
      { _id: id, user_id: req.user._id },
      updates,
      { new: true }
    );

    if (!workout) {
      return res.status(404).json({ error: 'Workout not found' });
    }

    return res.status(200).json(toResponseWorkout(workout));
  } catch (error) {
    console.error('Failed to update workout', error);
    return res.status(500).json({ error: 'Unable to update workout' });
  }
};

module.exports = {
  getWorkouts,
  getWorkout,
  createWorkout,
  deleteWorkout,
  updateWorkout,
};
