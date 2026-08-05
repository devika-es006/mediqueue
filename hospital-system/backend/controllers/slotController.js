const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { success, error } = require('../utils/apiResponse');
const slotService = require('../services/slotService');

// @desc   Get available slots for a doctor on a given date (API 6)
// @route  GET /api/slots?doctor_id=&date=
// @access Private
const getAvailableSlots = asyncHandler(async (req, res) => {
  const { doctor_id, date } = req.query;

  const doctor = await User.findOne({ _id: doctor_id, role: 'doctor' });
  if (!doctor) {
    return error(res, 404, 'Doctor not found');
  }

  const { slots, fromCache } = await slotService.getAvailableSlots(doctor_id, date);

  return success(res, 200, 'Available slots fetched', {
    doctor_id,
    date,
    slots,
    cached: fromCache,
  });
});

module.exports = { getAvailableSlots };
