const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { calculateBmi } = require('../controllers/bmiController');

router.post('/', auth, calculateBmi);

module.exports = router;
