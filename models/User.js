const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6
  },
  height: {
    type: Number,
    default: null
  },
  weight: {
    type: Number,
    default: null
  },
  goal: {
    type: String,
    enum: ['Weight Loss', 'Weight Gain', 'Muscle Building', 'General Fitness'],
    default: 'General Fitness'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
