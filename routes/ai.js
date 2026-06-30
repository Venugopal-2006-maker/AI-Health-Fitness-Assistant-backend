const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { generateWorkoutPlan, generateMealPlan, generateHealthTip } = require('../controllers/aiController');

router.post('/workout-plan', auth, generateWorkoutPlan);
router.post('/meal-plan', auth, generateMealPlan);
router.post('/health-tip', auth, generateHealthTip);

module.exports = router;
