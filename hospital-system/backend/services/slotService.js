const { getRedisClient } = require('../config/redis');
const Appointment = require('../models/Appointment');

const SLOT_CACHE_TTL_SECONDS = 60; // short TTL since slots change frequently

// The hospital's standard bookable time slots for a single day
const ALL_TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM',
];

const slotCacheKey = (doctorId, date) => `doctor:${doctorId}:slots:${date}`;

/**
 * Computes remaining available slots for a doctor on a given date,
 * using Redis (SETEX) as a short-lived cache in front of MongoDB.
 */
const getAvailableSlots = async (doctorId, date) => {
  const redis = getRedisClient();
  const cacheKey = slotCacheKey(doctorId, date);

  const cached = await redis.get(cacheKey);
  if (cached) {
    return { slots: JSON.parse(cached), fromCache: true };
  }

  const booked = await Appointment.find({
    doctor_id: doctorId,
    appointment_date: date,
    consultation_status: { $in: ['Pending', 'In Progress'] },
  }).select('time_slot');

  const bookedSet = new Set(booked.map((b) => b.time_slot));
  const available = ALL_TIME_SLOTS.filter((slot) => !bookedSet.has(slot));

  await redis.setEx(cacheKey, SLOT_CACHE_TTL_SECONDS, JSON.stringify(available));

  return { slots: available, fromCache: false };
};

/**
 * Invalidate the slot cache for a doctor/date — call after any booking,
 * cancellation, or status change that could affect slot availability.
 */
const invalidateSlotCache = async (doctorId, date) => {
  const redis = getRedisClient();
  await redis.del(slotCacheKey(doctorId, date));
};

module.exports = { ALL_TIME_SLOTS, getAvailableSlots, invalidateSlotCache };
