const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { addWorkout, getWorkouts, deleteWorkout } = require('../controllers/workoutController');

router.post('/', auth, addWorkout);
router.get('/', auth, getWorkouts);
router.delete('/:id', auth, deleteWorkout);

module.exports = router;
