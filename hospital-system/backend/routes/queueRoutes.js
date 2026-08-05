const express = require('express');
const router = express.Router();
const { getDoctorQueue, getNextPatient } = require('../controllers/queueController');
const { doctorIdParamValidator } = require('../validators/appointmentValidator');
const validateRequest = require('../middlewares/validateMiddleware');
const { protect } = require('../middlewares/authMiddleware');

// API 2: Get Doctor Queue
router.get('/:doctorId', protect, doctorIdParamValidator, validateRequest, getDoctorQueue);

// API 4: Get Next Patient
router.get('/:doctorId/next', protect, doctorIdParamValidator, validateRequest, getNextPatient);

module.exports = router;
