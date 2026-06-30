const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { addMeal, getMeals, deleteMeal } = require('../controllers/mealController');

router.post('/', auth, addMeal);
router.get('/', auth, getMeals);
router.delete('/:id', auth, deleteMeal);

module.exports = router;
