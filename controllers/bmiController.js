const Bmi = require('../models/Bmi');

// @desc    Calculate and store BMI
// @route   POST /api/bmi
exports.calculateBmi = async (req, res) => {
  try {
    const { height, weight } = req.body;

    if (!height || !weight) {
      return res.status(400).json({ message: 'Please provide height (cm) and weight (kg)' });
    }

    const heightInMeters = height / 100;
    const bmiValue = parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(1));

    let category;
    if (bmiValue < 18.5) {
      category = 'Underweight';
    } else if (bmiValue < 25) {
      category = 'Normal';
    } else if (bmiValue < 30) {
      category = 'Overweight';
    } else {
      category = 'Obese';
    }

    const bmiRecord = await Bmi.create({
      userId: req.user.id,
      height,
      weight,
      bmi: bmiValue,
      category
    });

    res.status(201).json({
      bmi: bmiValue,
      category,
      record: bmiRecord
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
