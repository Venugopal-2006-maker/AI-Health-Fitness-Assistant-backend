const mongoose = require('mongoose');

const bmiSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  height: {
    type: Number,
    required: true
  },
  weight: {
    type: Number,
    required: true
  },
  bmi: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Underweight', 'Normal', 'Overweight', 'Obese']
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Bmi', bmiSchema);
