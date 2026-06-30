const Meal = require('../models/Meal');

// @desc    Add a meal
// @route   POST /api/meals
exports.addMeal = async (req, res) => {
  try {
    const { food, calories, quantity } = req.body;

    if (!food || !calories) {
      return res.status(400).json({ message: 'Please provide food name and calories' });
    }

    const meal = await Meal.create({
      userId: req.user.id,
      food,
      calories,
      quantity: quantity || 1
    });

    res.status(201).json(meal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get meals for user
// @route   GET /api/meals?days=7
exports.getMeals = async (req, res) => {
  try {
    const { days } = req.query;
    const query = { userId: req.user.id };

    if (days) {
      const dateFrom = new Date();
      dateFrom.setDate(dateFrom.getDate() - parseInt(days));
      dateFrom.setHours(0, 0, 0, 0);
      query.date = { $gte: dateFrom };
    }

    const meals = await Meal.find(query).sort({ date: -1 });
    res.json(meals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a meal
// @route   DELETE /api/meals/:id
exports.deleteMeal = async (req, res) => {
  try {
    const meal = await Meal.findById(req.params.id);

    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    if (meal.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Meal.findByIdAndDelete(req.params.id);
    res.json({ message: 'Meal deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
