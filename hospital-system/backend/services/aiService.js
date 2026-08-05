const Appointment = require('../models/Appointment');
const { ALL_TIME_SLOTS } = require('./slotService');

/**
 * Simple, explainable AI-style recommendation algorithm (no external AI API).
 *
 * Scoring heuristic per time slot, across the doctor's appointment history:
 *   + booking_frequency : how often this slot has been booked historically
 *                          (popularity / demand signal)
 *   - congestion_penalty : how often this slot ends up with multiple people
 *                          waiting concurrently (approximated by cancellations
 *                          and current pending load), i.e. "least congestion"
 *   - cancellation_penalty : slots with a high cancellation rate are
 *                          deprioritized, since they may indicate patient
 *                          dissatisfaction with that time
 *
 * Final score = bookingFrequency - (cancellationRate * 2) - congestion
 * We return the top 5 slots sorted by descending score. Ties fall back to
 * chronological slot order.
 */
const recommendSlots = async (doctorId) => {
  const history = await Appointment.find({ doctor_id: doctorId }).select(
    'time_slot consultation_status'
  );

  const stats = {};
  ALL_TIME_SLOTS.forEach((slot) => {
    stats[slot] = { bookings: 0, cancellations: 0, active: 0 };
  });

  for (const appt of history) {
    if (!stats[appt.time_slot]) {
      stats[appt.time_slot] = { bookings: 0, cancellations: 0, active: 0 };
    }
    const s = stats[appt.time_slot];
    s.bookings += 1;
    if (appt.consultation_status === 'Cancelled') s.cancellations += 1;
    if (appt.consultation_status === 'Pending' || appt.consultation_status === 'In Progress') {
      s.active += 1;
    }
  }

  const scored = Object.entries(stats).map(([slot, s], index) => {
    const cancellationRate = s.bookings > 0 ? s.cancellations / s.bookings : 0;
    const congestion = s.active; // more currently-active bookings = more congested
    const score = s.bookings - cancellationRate * 2 - congestion * 0.5;
    return { slot, score, index, bookings: s.bookings, cancellations: s.cancellations };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.index - b.index; // stable chronological tiebreaker
  });

  return scored.slice(0, 5).map((s) => s.slot);
};

module.exports = { recommendSlots };
