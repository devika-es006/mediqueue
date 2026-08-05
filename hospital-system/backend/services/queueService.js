const { getRedisClient } = require('../config/redis');
const Appointment = require('../models/Appointment');

const queueKey = (doctorId) => `doctor:${doctorId}:queue`;

/**
 * Push an appointment onto the tail of a doctor's Redis queue (LPUSH per spec,
 * but we push to the right and read with LRANGE 0 -1 combined with a
 * consistent push direction so queue order == arrival order).
 * We store queue entries as JSON strings: { appointmentId, patientId, queueNumber }
 */
const pushToQueue = async (doctorId, entry) => {
  const redis = getRedisClient();
  await redis.rPush(queueKey(doctorId), JSON.stringify(entry));
};

/**
 * Remove a specific appointment entry from a doctor's queue by appointmentId.
 */
const removeFromQueue = async (doctorId, appointmentId) => {
  const redis = getRedisClient();
  const items = await redis.lRange(queueKey(doctorId), 0, -1);
  const target = items.find((raw) => JSON.parse(raw).appointmentId === String(appointmentId));
  if (target) {
    await redis.lRem(queueKey(doctorId), 1, target);
  }
};

/**
 * Return the ordered list of queue entries for a doctor, rebuilding
 * from MongoDB if the Redis queue is empty/missing (cache-aside pattern).
 */
const getQueue = async (doctorId, dateStr) => {
  const redis = getRedisClient();
  let items = await redis.lRange(queueKey(doctorId), 0, -1);

  if (items.length === 0) {
    const rebuilt = await rebuildQueueFromDB(doctorId, dateStr);
    items = rebuilt.map((entry) => JSON.stringify(entry));
  }

  return items.map((raw) => JSON.parse(raw));
};

/**
 * Rebuilds a doctor's Redis queue from MongoDB (source of truth) — used when
 * cache is empty (e.g. after a Redis restart) or explicitly invalidated.
 */
const rebuildQueueFromDB = async (doctorId, dateStr) => {
  const redis = getRedisClient();
  const date = dateStr || new Date().toISOString().slice(0, 10);

  const appointments = await Appointment.find({
    doctor_id: doctorId,
    appointment_date: date,
    consultation_status: { $in: ['Pending', 'In Progress'] },
  }).sort({ queue_number: 1 });

  await redis.del(queueKey(doctorId));

  const entries = [];
  for (const appt of appointments) {
    const entry = {
      appointmentId: String(appt._id),
      patientId: String(appt.patient_id),
      queueNumber: appt.queue_number,
      timeSlot: appt.time_slot,
    };
    await redis.rPush(queueKey(doctorId), JSON.stringify(entry));
    entries.push(entry);
  }

  return entries;
};

/**
 * Peek the first (next) patient in a doctor's queue without removing them.
 */
const peekNext = async (doctorId) => {
  const redis = getRedisClient();
  const items = await redis.lRange(queueKey(doctorId), 0, 0);
  return items.length ? JSON.parse(items[0]) : null;
};

/**
 * Generates the next queue number for a doctor on a given date by counting
 * active (non-cancelled) appointments for that doctor/date.
 */
const generateQueueNumber = async (doctorId, dateStr) => {
  const count = await Appointment.countDocuments({
    doctor_id: doctorId,
    appointment_date: dateStr,
    consultation_status: { $ne: 'Cancelled' },
  });
  return count + 1;
};

const clearQueueCache = async (doctorId) => {
  const redis = getRedisClient();
  await redis.del(queueKey(doctorId));
};

module.exports = {
  queueKey,
  pushToQueue,
  removeFromQueue,
  getQueue,
  rebuildQueueFromDB,
  peekNext,
  generateQueueNumber,
  clearQueueCache,
};
