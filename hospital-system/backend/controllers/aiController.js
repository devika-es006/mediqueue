const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { success, error } = require('../utils/apiResponse');
const { recommendSlots } = require('../services/aiService');

// @desc   AI-based slot recommendation for a doctor (API 7)
// @route  GET /api/ai/recommendation/:doctorId
// @access Private
const getSlotRecommendation = asyncHandler(async (req, res) => {
  const { doctorId } = req.params;

  const doctor = await User.findOne({ _id: doctorId, role: 'doctor' });
  if (!doctor) {
    return error(res, 404, 'Doctor not found');
  }

  const recommendations = await recommendSlots(doctorId);

  return success(res, 200, 'AI slot recommendations generated', {
    doctorId,
    recommended_slots: recommendations,
  });
});

module.exports = { getSlotRecommendation };
