const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');

// @desc   List all doctors, optionally filtered by specialization search
// @route  GET /api/doctors?search=
// @access Private
const listDoctors = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = { role: 'doctor' };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { specialization: { $regex: search, $options: 'i' } },
    ];
  }

  const doctors = await User.find(filter).select('name email specialization');
  return success(res, 200, 'Doctors fetched', { doctors });
});

module.exports = { listDoctors };
