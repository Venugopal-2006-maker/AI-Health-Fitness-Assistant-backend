const Workout = require('../models/Workout');

// @desc    Add a workout
// @route   POST /api/workouts
exports.addWorkout = async (req, res) => {
  try {
    const { workout, duration, caloriesBurned } = req.body;

    if (!workout || !duration || !caloriesBurned) {
      return res.status(400).json({ message: 'Please provide workout name, duration, and calories burned' });
    }

    const newWorkout = await Workout.create({
      userId: req.user.id,
      workout,
      duration,
      caloriesBurned
    });

    res.status(201).json(newWorkout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get workouts for user
// @route   GET /api/workouts?days=7
exports.getWorkouts = async (req, res) => {
  try {
    const { days } = req.query;
    const query = { userId: req.user.id };

    if (days) {
      const dateFrom = new Date();
      dateFrom.setDate(dateFrom.getDate() - parseInt(days));
      dateFrom.setHours(0, 0, 0, 0);
      query.date = { $gte: dateFrom };
    }

    const workouts = await Workout.find(query).sort({ date: -1 });
    res.json(workouts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a workout
// @route   DELETE /api/workouts/:id
exports.deleteWorkout = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' });
    }

    if (workout.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Workout.findByIdAndDelete(req.params.id);
    res.json({ message: 'Workout deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
