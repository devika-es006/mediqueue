const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { success, error } = require('../utils/apiResponse');
const queueService = require('../services/queueService');
const slotService = require('../services/slotService');
const { appEvents, EVENTS } = require('../events/appointmentEvents');

// @desc   Create a new appointment (API 1)
// @route  POST /api/appointments
// @access Private (patient)
const createAppointment = asyncHandler(async (req, res) => {
  const { patient_id, doctor_id, time_slot, date } = req.body;

  // Validate doctor exists and is actually a doctor
  const doctor = await User.findOne({ _id: doctor_id, role: 'doctor' });
  if (!doctor) {
    return error(res, 404, 'Doctor not found');
  }

  // Validate patient exists
  const patient = await User.findOne({ _id: patient_id, role: 'patient' });
  if (!patient) {
    return error(res, 404, 'Patient not found');
  }

  // Check slot availability against the currently computed available slots
  const { slots: availableSlots } = await slotService.getAvailableSlots(doctor_id, date);
  if (!availableSlots.includes(time_slot)) {
    return error(res, 409, 'Selected time slot is not available. Please choose another slot.');
  }

  // Generate the queue number for this doctor/date
  const queue_number = await queueService.generateQueueNumber(doctor_id, date);

  let appointment;
  try {
    // Prevent double booking is additionally enforced at the DB layer via a
    // partial unique index on (doctor_id, appointment_date, time_slot).
    appointment = await Appointment.create({
      patient_id,
      doctor_id,
      appointment_date: date,
      time_slot,
      queue_number,
      consultation_status: 'Pending',
    });
  } catch (err) {
    if (err.code === 11000) {
      return error(res, 409, 'This slot has just been booked by someone else. Please choose another slot.');
    }
    throw err;
  }

  // Push into Redis queue
  await queueService.pushToQueue(doctor_id, {
    appointmentId: String(appointment._id),
    patientId: String(patient_id),
    queueNumber: queue_number,
    timeSlot: time_slot,
  });

  // Invalidate slot cache since a slot was just taken
  await slotService.invalidateSlotCache(doctor_id, date);

  // Emit real-time events
  appEvents.emit(EVENTS.APPOINTMENT_CREATED, {
    doctorId: String(doctor_id),
    appointmentId: String(appointment._id),
    patientName: patient.name,
    queueNumber: queue_number,
    timeSlot: time_slot,
    date,
  });
  appEvents.emit(EVENTS.QUEUE_UPDATED, { doctorId: String(doctor_id), date });

  return success(res, 201, 'Appointment booked successfully', {
    appointment,
    queue_number,
  });
});

// @desc   Update consultation status (API 3)
// @route  PUT /api/appointments/:id/status
// @access Private (doctor, admin)
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    return error(res, 404, 'Appointment not found');
  }

  appointment.consultation_status = status;
  await appointment.save();

  const doctorId = String(appointment.doctor_id);

  if (status === 'Completed') {
    // Remove from Redis queue
    await queueService.removeFromQueue(doctorId, appointment._id);

    // Notify next patient
    const next = await queueService.peekNext(doctorId);
    appEvents.emit(EVENTS.NEXT_PATIENT_CALLED, {
      doctorId,
      next: next || null,
    });
  }

  appEvents.emit(EVENTS.CONSULTATION_COMPLETED, {
    doctorId,
    appointmentId: String(appointment._id),
    status,
  });
  appEvents.emit(EVENTS.QUEUE_UPDATED, { doctorId, date: appointment.appointment_date });

  return success(res, 200, 'Consultation status updated', { appointment });
});

// @desc   Cancel an appointment (API 5)
// @route  DELETE /api/appointments/:id
// @access Private (patient, admin)
const cancelAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    return error(res, 404, 'Appointment not found');
  }

  const doctorId = String(appointment.doctor_id);
  const date = appointment.appointment_date;

  appointment.consultation_status = 'Cancelled';
  await appointment.save();

  // Remove patient from Redis queue
  await queueService.removeFromQueue(doctorId, appointment._id);

  // Rebuild remaining queue positions from DB to keep numbering consistent
  await queueService.rebuildQueueFromDB(doctorId, date);

  // Update slot cache since a slot just freed up
  await slotService.invalidateSlotCache(doctorId, date);

  // Notify doctor + broadcast
  appEvents.emit(EVENTS.APPOINTMENT_CANCELLED, {
    doctorId,
    appointmentId: String(appointment._id),
  });
  appEvents.emit(EVENTS.QUEUE_UPDATED, { doctorId, date });

  return success(res, 200, 'Appointment cancelled successfully');
});

// @desc   Get appointments for the logged-in patient
// @route  GET /api/appointments/my
// @access Private (patient)
const getMyAppointments = asyncHandler(async (req, res) => {
  const { status, date, page = 1, limit = 10 } = req.query;
  const filter = { patient_id: req.user._id };
  if (status) filter.consultation_status = status;
  if (date) filter.appointment_date = date;

  const skip = (Number(page) - 1) * Number(limit);

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate('doctor_id', 'name specialization')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Appointment.countDocuments(filter),
  ]);

  return success(res, 200, 'Appointments fetched', {
    appointments,
    pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
  });
});

// @desc   Get appointments for the logged-in doctor (today's queue etc.)
// @route  GET /api/appointments/doctor
// @access Private (doctor)
const getDoctorAppointments = asyncHandler(async (req, res) => {
  const { date } = req.query;
  const filter = { doctor_id: req.user._id };
  if (date) filter.appointment_date = date;

  const appointments = await Appointment.find(filter)
    .populate('patient_id', 'name email phone')
    .sort({ queue_number: 1 });

  return success(res, 200, 'Doctor appointments fetched', { appointments });
});

module.exports = {
  createAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  getMyAppointments,
  getDoctorAppointments,
};
