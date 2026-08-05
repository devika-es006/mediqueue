const User = require('../models/User');
const Appointment = require('../models/Appointment');
const asyncHandler = require('../utils/asyncHandler');
const { success, error } = require('../utils/apiResponse');
const queueService = require('../services/queueService');

// @desc   Get a doctor's live queue (API 2)
// @route  GET /api/queue/:doctorId
// @access Private
const getDoctorQueue = asyncHandler(async (req, res) => {
  const { doctorId } = req.params;
  const date = req.query.date || new Date().toISOString().slice(0, 10);

  const doctor = await User.findOne({ _id: doctorId, role: 'doctor' });
  if (!doctor) {
    return error(res, 404, 'Doctor not found');
  }

  const queue = await queueService.getQueue(doctorId, date);

  // Enrich with patient names + queue positions
  const patientIds = queue.map((q) => q.patientId);
  const patients = await User.find({ _id: { $in: patientIds } }).select('name email');
  const patientMap = {};
  patients.forEach((p) => (patientMap[String(p._id)] = p));

  const enriched = queue.map((entry, idx) => ({
    position: idx + 1,
    appointmentId: entry.appointmentId,
    queueNumber: entry.queueNumber,
    timeSlot: entry.timeSlot,
    patient: patientMap[entry.patientId]
      ? { id: entry.patientId, name: patientMap[entry.patientId].name }
      : { id: entry.patientId, name: 'Unknown' },
  }));

  return success(res, 200, 'Queue fetched', { doctorId, date, queue: enriched });
});

// @desc   Get next patient in queue (API 4)
// @route  GET /api/queue/:doctorId/next
// @access Private (doctor)
const getNextPatient = asyncHandler(async (req, res) => {
  const { doctorId } = req.params;

  const next = await queueService.peekNext(doctorId);
  if (!next) {
    return success(res, 200, 'No patients currently in queue', { next: null });
  }

  const appointment = await Appointment.findById(next.appointmentId).populate(
    'patient_id',
    'name'
  );

  if (!appointment) {
    return error(res, 404, 'Appointment record not found for next patient');
  }

  return success(res, 200, 'Next patient fetched', {
    next: {
      patientName: appointment.patient_id.name,
      queueNumber: appointment.queue_number,
      appointmentTime: appointment.time_slot,
      appointmentId: String(appointment._id),
    },
  });
});

module.exports = { getDoctorQueue, getNextPatient };
