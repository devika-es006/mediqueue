const express = require('express');
const router = express.Router();
const {
  createAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  getMyAppointments,
  getDoctorAppointments,
} = require('../controllers/appointmentController');
const {
  createAppointmentValidator,
  appointmentIdParamValidator,
  updateStatusValidator,
} = require('../validators/appointmentValidator');
const validateRequest = require('../middlewares/validateMiddleware');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

// API 1: Create Appointment
router.post(
  '/',
  protect,
  authorize('patient', 'admin'),
  createAppointmentValidator,
  validateRequest,
  createAppointment
);

// API 3: Update Consultation Status
router.put(
  '/:id/status',
  protect,
  authorize('doctor', 'admin'),
  updateStatusValidator,
  validateRequest,
  updateAppointmentStatus
);

// API 5: Cancel Appointment
router.delete(
  '/:id',
  protect,
  authorize('patient', 'admin'),
  appointmentIdParamValidator,
  validateRequest,
  cancelAppointment
);

// Helper listing endpoints for dashboards
router.get('/my', protect, authorize('patient'), getMyAppointments);
router.get('/doctor', protect, authorize('doctor'), getDoctorAppointments);

module.exports = router;
