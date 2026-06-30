const { GoogleGenerativeAI } = require('@google/generative-ai');
const WorkoutPlan = require('../models/WorkoutPlan');
const MealPlan = require('../models/MealPlan');
const HealthTip = require('../models/HealthTip');

// List of models to try in order (fallback chain)
const MODELS = [
  'gemini-1.5-flash-latest',
  'gemini-1.5-pro-latest'
];

// Helper to call Gemini AI with automatic model fallback + retry
async function generateAIResponse(prompt) {
 const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function generateAIResponse(prompt) {
  const MODELS = [
    "gemini-1.5-flash-latest",
    "gemini-1.5-pro-latest"
  ];

  for (const modelName of MODELS) {
    try {
      console.log(`🤖 Trying model: ${modelName}`);

      const model = genAI.getGenerativeModel({ model: modelName });

      const result = await model.generateContent(prompt);
      const text = result.response.text();

      return text;

    } catch (err) {
      console.log(`⚠️ Model ${modelName} failed:`, err.message);
    }
  }

  throw new Error("All Gemini models failed");
}
  for (const modelName of MODELS) {
    try {
      console.log(`🤖 Trying model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      console.log(`✅ Got response from: ${modelName}`);
      return text;
    } catch (err) {
      console.warn(`⚠️  Model ${modelName} failed: ${err.message}`);
      // If quota exceeded, try next model
      if (err.status === 429 || err.message.includes('quota') || err.message.includes('429')) {
        continue;
      }
      // If invalid API key, stop immediately
      if (err.status === 400 && err.message.includes('API key')) {
        throw new Error('Invalid Gemini API Key. Please check your .env file.');
      }
      // For other errors, try next model
      continue;
    }
  }

  // All models failed — throw to use fallback
  throw new Error('ALL_MODELS_FAILED');
}

// Helper: robustly parse JSON from AI response
function parseAIJson(text) {
  if (!text) throw new Error('Empty response from AI');

  let cleaned = text.trim();

  // Remove markdown code block markers
  cleaned = cleaned.replace(/^```json\s*/i, '');
  cleaned = cleaned.replace(/^```\s*/i, '');
  cleaned = cleaned.replace(/\s*```$/i, '');
  cleaned = cleaned.trim();

  // Try direct parse first
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // Try extracting JSON object from text
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e2) {
        throw new Error('Could not parse AI response as JSON');
      }
    }
    throw new Error('No valid JSON found in AI response');
  }
}

// ─────────────────────────────────────────
// FALLBACK DATA (used when AI quota exceeded)
// ─────────────────────────────────────────

function getFallbackWorkoutPlan(fitnessGoal) {
  return {
    weeklyPlan: [
      {
        day: 'Monday', focus: 'Chest & Triceps',
        exercises: [
          { name: 'Push Ups', sets: 3, reps: '15', duration: '5 min', rest: '60 sec' },
          { name: 'Dumbbell Press', sets: 3, reps: '12', duration: '8 min', rest: '90 sec' },
          { name: 'Tricep Dips', sets: 3, reps: '10', duration: '5 min', rest: '60 sec' }
        ],
        totalDuration: '45 min'
      },
      {
        day: 'Tuesday', focus: 'Back & Biceps',
        exercises: [
          { name: 'Pull Ups', sets: 3, reps: '8', duration: '6 min', rest: '90 sec' },
          { name: 'Dumbbell Rows', sets: 3, reps: '12', duration: '8 min', rest: '60 sec' },
          { name: 'Bicep Curls', sets: 3, reps: '15', duration: '5 min', rest: '60 sec' }
        ],
        totalDuration: '40 min'
      },
      {
        day: 'Wednesday', focus: 'Active Recovery',
        exercises: [
          { name: 'Light Walking', sets: 1, reps: '1', duration: '20 min', rest: 'None' },
          { name: 'Yoga Stretching', sets: 1, reps: '1', duration: '15 min', rest: 'None' }
        ],
        totalDuration: '35 min'
      },
      {
        day: 'Thursday', focus: 'Legs & Glutes',
        exercises: [
          { name: 'Squats', sets: 4, reps: '15', duration: '10 min', rest: '90 sec' },
          { name: 'Lunges', sets: 3, reps: '12 each', duration: '8 min', rest: '60 sec' },
          { name: 'Calf Raises', sets: 3, reps: '20', duration: '5 min', rest: '45 sec' }
        ],
        totalDuration: '45 min'
      },
      {
        day: 'Friday', focus: 'Shoulders & Core',
        exercises: [
          { name: 'Shoulder Press', sets: 3, reps: '12', duration: '8 min', rest: '60 sec' },
          { name: 'Lateral Raises', sets: 3, reps: '15', duration: '6 min', rest: '45 sec' },
          { name: 'Plank', sets: 3, reps: '45 sec', duration: '5 min', rest: '30 sec' }
        ],
        totalDuration: '40 min'
      },
      {
        day: 'Saturday', focus: 'Cardio & HIIT',
        exercises: [
          { name: 'Jumping Jacks', sets: 4, reps: '30', duration: '5 min', rest: '30 sec' },
          { name: 'Burpees', sets: 3, reps: '10', duration: '5 min', rest: '60 sec' },
          { name: 'Mountain Climbers', sets: 3, reps: '20', duration: '5 min', rest: '45 sec' }
        ],
        totalDuration: '35 min'
      },
      {
        day: 'Sunday', focus: 'Rest Day',
        exercises: [
          { name: 'Full Body Stretch', sets: 1, reps: '1', duration: '20 min', rest: 'None' }
        ],
        totalDuration: '20 min'
      }
    ],
    notes: `This is a balanced 7-day plan tailored for ${fitnessGoal}. Ensure proper warm-up before each session, stay hydrated, and get 7-8 hours of sleep for best recovery and results.`
  };
}

function getFallbackMealPlan(goal, dietType) {
  const isVeg = dietType === 'Vegetarian' || dietType === 'Vegan';
  return {
    mealPlan: {
      breakfast: {
        title: 'Nutritious Morning Start',
        items: [
          { food: isVeg ? 'Oatmeal with Almonds' : 'Scrambled Eggs', portion: '1 bowl', calories: 280, protein: '12g', carbs: '35g', fat: '8g' },
          { food: 'Banana', portion: '1 medium', calories: 90, protein: '1g', carbs: '23g', fat: '0g' },
          { food: 'Green Tea', portion: '1 cup', calories: 5, protein: '0g', carbs: '1g', fat: '0g' }
        ],
        totalCalories: 375
      },
      lunch: {
        title: 'Balanced Midday Meal',
        items: [
          { food: isVeg ? 'Lentil Dal with Rice' : 'Grilled Chicken Breast', portion: '1 plate', calories: 350, protein: '28g', carbs: '40g', fat: '8g' },
          { food: 'Mixed Salad', portion: '1 bowl', calories: 80, protein: '2g', carbs: '12g', fat: '3g' },
          { food: 'Buttermilk', portion: '1 glass', calories: 60, protein: '3g', carbs: '8g', fat: '1g' }
        ],
        totalCalories: 490
      },
      dinner: {
        title: 'Light & Healthy Dinner',
        items: [
          { food: isVeg ? 'Paneer Stir Fry with Veggies' : 'Baked Salmon with Quinoa', portion: '1 bowl', calories: 320, protein: '25g', carbs: '30g', fat: '10g' },
          { food: 'Whole Wheat Roti', portion: '2 rotis', calories: 140, protein: '4g', carbs: '28g', fat: '2g' }
        ],
        totalCalories: 460
      },
      snacks: {
        title: 'Healthy Snacks',
        items: [
          { food: 'Mixed Nuts', portion: '1 handful', calories: 170, protein: '5g', carbs: '8g', fat: '14g' },
          { food: 'Apple', portion: '1 medium', calories: 80, protein: '0g', carbs: '21g', fat: '0g' }
        ],
        totalCalories: 250
      }
    },
    totalDailyCalories: 1575,
    notes: `This ${dietType} meal plan supports your goal of ${goal}. Drink at least 2-3 litres of water daily, avoid processed foods, and eat every 3-4 hours to keep your metabolism active.`
  };
}

function getFallbackHealthTips() {
  return {
    tips: {
      daily: [
        { title: 'Start Your Day with Water', description: 'Drink a large glass of water (500ml) immediately after waking up to rehydrate your body and kickstart your metabolism.' },
        { title: 'Take 10,000 Steps Daily', description: 'Walking 10,000 steps per day significantly improves cardiovascular health, mood, and calorie burning without intense effort.' },
        { title: 'Eat Mindfully', description: 'Eat slowly, chew your food well, and avoid screens during meals. This improves digestion and prevents overeating by up to 20%.' }
      ],
      hydration: [
        { title: 'Drink Water Before Every Meal', description: 'Drinking 500ml of water 30 minutes before meals can reduce calorie intake and improve digestion significantly.' },
        { title: 'Track Your Hydration', description: 'Aim for 8-10 glasses (2-3 litres) of water daily. Use a marked water bottle to track your progress throughout the day.' },
        { title: 'Electrolyte Balance', description: 'After intense workouts, replenish electrolytes naturally with coconut water, bananas, or lemon water with a pinch of salt.' }
      ],
      sleep: [
        { title: 'Maintain a Sleep Schedule', description: 'Go to bed and wake up at the same time every day — even on weekends. This strengthens your circadian rhythm and improves sleep quality.' },
        { title: 'Avoid Screens 1 Hour Before Bed', description: 'Blue light from phones and laptops suppresses melatonin production by up to 50%. Switch to reading or light stretching before sleep.' },
        { title: 'Optimize Your Sleep Environment', description: 'Keep your bedroom cool (18-20°C), dark, and quiet. These three conditions trigger the deepest phases of restorative sleep.' }
      ],
      exercise: [
        { title: 'Warm Up Before Every Workout', description: 'Always spend 5-10 minutes warming up with dynamic stretches and light cardio to prevent injuries and improve performance.' },
        { title: 'Progressive Overload', description: 'Gradually increase weights, reps, or intensity every week to keep challenging your muscles and ensure continuous strength gains.' },
        { title: 'Rest Days Are Essential', description: 'Muscles grow during rest, not during workouts. Schedule at least 1-2 rest or active recovery days per week for optimal progress.' }
      ]
    }
  };
}

// ─────────────────────────────────────────
// ROUTE HANDLERS
// ─────────────────────────────────────────

// @desc    Generate AI workout plan
// @route   POST /api/ai/workout-plan
exports.generateWorkoutPlan = async (req, res) => {
  try {
    const { age, gender, weight, height, fitnessGoal } = req.body;

    if (!age || !gender || !weight || !height || !fitnessGoal) {
      return res.status(400).json({ message: 'Please provide all fields: age, gender, weight, height, fitnessGoal' });
    }

    let plan;
    let usedFallback = false;

    try {
      const prompt = `Create a weekly workout plan for:
Age: ${age}, Gender: ${gender}, Weight: ${weight}kg, Height: ${height}cm, Goal: ${fitnessGoal}
Return ONLY valid JSON, no markdown, no extra text:
{"weeklyPlan":[{"day":"Monday","focus":"Chest","exercises":[{"name":"Push Ups","sets":3,"reps":"15","duration":"5 min","rest":"60 sec"}],"totalDuration":"45 min"}],"notes":"advice"}
Include all 7 days.`;

      const aiText = await generateAIResponse(prompt);
      plan = parseAIJson(aiText);
    } catch (aiError) {
      console.warn('⚠️  AI failed, using fallback workout plan:', aiError.message);
      plan = getFallbackWorkoutPlan(fitnessGoal);
      usedFallback = true;
    }

    const savedPlan = await WorkoutPlan.create({ userId: req.user.id, plan });
    res.status(201).json({ plan, _id: savedPlan._id, usedFallback });

  } catch (error) {
    console.error('Workout Plan Error:', error);
    res.status(500).json({ message: 'Failed to generate workout plan: ' + error.message });
  }
};

// @desc    Generate AI meal plan
// @route   POST /api/ai/meal-plan
exports.generateMealPlan = async (req, res) => {
  try {
    const { age, weight, goal, dietType } = req.body;

    if (!age || !weight || !goal || !dietType) {
      return res.status(400).json({ message: 'Please provide all fields: age, weight, goal, dietType' });
    }

    let plan;
    let usedFallback = false;

    try {
      const prompt = `Create a daily meal plan for:
Age: ${age}, Weight: ${weight}kg, Goal: ${goal}, Diet: ${dietType}
Return ONLY valid JSON, no markdown, no extra text:
{"mealPlan":{"breakfast":{"title":"title","items":[{"food":"name","portion":"1 cup","calories":250,"protein":"10g","carbs":"30g","fat":"5g"}],"totalCalories":250},"lunch":{"title":"title","items":[{"food":"name","portion":"1 plate","calories":400,"protein":"25g","carbs":"45g","fat":"12g"}],"totalCalories":400},"dinner":{"title":"title","items":[{"food":"name","portion":"1 bowl","calories":350,"protein":"20g","carbs":"40g","fat":"10g"}],"totalCalories":350},"snacks":{"title":"Snacks","items":[{"food":"name","portion":"1 piece","calories":150,"protein":"5g","carbs":"20g","fat":"3g"}],"totalCalories":150}},"totalDailyCalories":1150,"notes":"advice"}`;

      const aiText = await generateAIResponse(prompt);
      plan = parseAIJson(aiText);
    } catch (aiError) {
      console.warn('⚠️  AI failed, using fallback meal plan:', aiError.message);
      plan = getFallbackMealPlan(goal, dietType);
      usedFallback = true;
    }

    const savedPlan = await MealPlan.create({ userId: req.user.id, plan });
    res.status(201).json({ plan, _id: savedPlan._id, usedFallback });

  } catch (error) {
    console.error('Meal Plan Error:', error);
    res.status(500).json({ message: 'Failed to generate meal plan: ' + error.message });
  }
};

// @desc    Generate AI health tips
// @route   POST /api/ai/health-tip
exports.generateHealthTip = async (req, res) => {
  try {
    let tips;
    let usedFallback = false;

    try {
      const prompt = `Generate health tips. Return ONLY valid JSON, no markdown, no extra text:
{"tips":{"daily":[{"title":"tip","description":"desc"}],"hydration":[{"title":"tip","description":"desc"}],"sleep":[{"title":"tip","description":"desc"}],"exercise":[{"title":"tip","description":"desc"}]}}
Provide 3 tips per category.`;

      const aiText = await generateAIResponse(prompt);
      tips = parseAIJson(aiText);
    } catch (aiError) {
      console.warn('⚠️  AI failed, using fallback health tips:', aiError.message);
      tips = getFallbackHealthTips();
      usedFallback = true;
    }

    const savedTip = await HealthTip.create({ userId: req.user.id, tips });
    res.status(201).json({ tips, _id: savedTip._id, usedFallback });

  } catch (error) {
    console.error('Health Tips Error:', error);
    res.status(500).json({ message: 'Failed to generate health tips: ' + error.message });
  }
};
