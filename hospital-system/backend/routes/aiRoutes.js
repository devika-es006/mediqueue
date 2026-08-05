const express = require('express');
const router = express.Router();
const { getSlotRecommendation } = require('../controllers/aiController');
const { doctorIdParamValidator } = require('../validators/appointmentValidator');
const validateRequest = require('../middlewares/validateMiddleware');
const { protect } = require('../middlewares/authMiddleware');

// API 7: AI Slot Recommendation
router.get('/recommendation/:doctorId', protect, doctorIdParamValidator, validateRequest, getSlotRecommendation);

module.exports = router;
