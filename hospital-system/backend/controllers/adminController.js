const User = require('../models/User');
const Appointment = require('../models/Appointment');
const bcrypt = require('bcryptjs');
const asyncHandler = require('../utils/asyncHandler');
const { success, error } = require('../utils/apiResponse');

// @desc   Get all doctors (admin management view)
// @route  GET /api/admin/doctors
const getDoctors = asyncHandler(async (req, res) => {
  const doctors = await User.find({ role: 'doctor' }).select('-password');
  return success(res, 200, 'Doctors fetched', { doctors });
});

// @desc   Create a new doctor
// @route  POST /api/admin/doctors
const createDoctor = asyncHandler(async (req, res) => {
  const { name, email, password, specialization } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return error(res, 409, 'A user with this email already exists');

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const doctor = await User.create({
    name,
    email,
    password: hashedPassword,
    role: 'doctor',
    specialization,
  });

  return success(res, 201, 'Doctor created successfully', {
    doctor: { id: doctor._id, name: doctor.name, email: doctor.email, specialization: doctor.specialization },
  });
});

// @desc   Deactivate/reactivate a doctor
// @route  PUT /api/admin/doctors/:id/toggle-status
const toggleDoctorStatus = asyncHandler(async (req, res) => {
  const doctor = await User.findOne({ _id: req.params.id, role: 'doctor' });
  if (!doctor) return error(res, 404, 'Doctor not found');

  doctor.isActive = !doctor.isActive;
  await doctor.save();

  return success(res, 200, `Doctor ${doctor.isActive ? 'activated' : 'deactivated'} successfully`, { doctor });
});

// @desc   Get all patients
// @route  GET /api/admin/patients
const getPatients = asyncHandler(async (req, res) => {
  const patients = await User.find({ role: 'patient' }).select('-password');
  return success(res, 200, 'Patients fetched', { patients });
});

// @desc   System-wide statistics + analytics for admin dashboard
// @route  GET /api/admin/analytics
const getAnalytics = asyncHandler(async (req, res) => {
  const [totalPatients, totalDoctors, totalAppointments, statusBreakdown] = await Promise.all([
    User.countDocuments({ role: 'patient' }),
    User.countDocuments({ role: 'doctor' }),
    Appointment.countDocuments(),
    Appointment.aggregate([
      { $group: { _id: '$consultation_status', count: { $sum: 1 } } },
    ]),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const todaysAppointments = await Appointment.countDocuments({ appointment_date: today });

  const breakdown = { Pending: 0, 'In Progress': 0, Completed: 0, Cancelled: 0 };
  statusBreakdown.forEach((s) => {
    breakdown[s._id] = s.count;
  });

  // Top 5 busiest doctors by appointment count
  const busiestDoctors = await Appointment.aggregate([
    { $group: { _id: '$doctor_id', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'doctor',
      },
    },
    { $unwind: '$doctor' },
    { $project: { name: '$doctor.name', specialization: '$doctor.specialization', count: 1 } },
  ]);

  return success(res, 200, 'Analytics fetched', {
    totalPatients,
    totalDoctors,
    totalAppointments,
    todaysAppointments,
    statusBreakdown: breakdown,
    busiestDoctors,
  });
});

module.exports = { getDoctors, createDoctor, toggleDoctorStatus, getPatients, getAnalytics };
