const express = require('express');
const router = express.Router();
const { getAvailableSlots } = require('../controllers/slotController');
const { slotsQueryValidator } = require('../validators/appointmentValidator');
const validateRequest = require('../middlewares/validateMiddleware');
const { protect } = require('../middlewares/authMiddleware');

// API 6: Get Available Slots
router.get('/', protect, slotsQueryValidator, validateRequest, getAvailableSlots);

module.exports = router;
