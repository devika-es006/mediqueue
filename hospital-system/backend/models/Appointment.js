const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    appointment_date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    time_slot: {
      type: String, // e.g. "10:00 AM"
      required: true,
    },
    consultation_status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    queue_number: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

// Prevent double booking of the exact same doctor/date/slot
appointmentSchema.index(
  { doctor_id: 1, appointment_date: 1, time_slot: 1 },
  {
    unique: true,
    partialFilterExpression: { consultation_status: { $in: ['Pending', 'In Progress'] } },
  }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
