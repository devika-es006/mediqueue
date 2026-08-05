const express = require('express');
const router = express.Router();
const {
  getDoctors,
  createDoctor,
  toggleDoctorStatus,
  getPatients,
  getAnalytics,
} = require('../controllers/adminController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.use(protect, authorize('admin'));

router.get('/doctors', getDoctors);
router.post('/doctors', createDoctor);
router.put('/doctors/:id/toggle-status', toggleDoctorStatus);
router.get('/patients', getPatients);
router.get('/analytics', getAnalytics);

module.exports = router;
