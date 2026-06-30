const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  workout: {
    type: String,
    required: [true, 'Workout name is required'],
    trim: true
  },
  duration: {
    type: Number,
    required: [true, 'Duration is required']
  },
  caloriesBurned: {
    type: Number,
    required: [true, 'Calories burned is required']
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Workout', workoutSchema);
