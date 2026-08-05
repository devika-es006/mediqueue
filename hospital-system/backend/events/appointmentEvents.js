const appEvents = require('./eventEmitter');

// Event name constants used across the app
const EVENTS = {
  APPOINTMENT_CREATED: 'appointment_created',
  APPOINTMENT_CANCELLED: 'appointment_cancelled',
  CONSULTATION_COMPLETED: 'consultation_completed',
  NEXT_PATIENT_CALLED: 'next_patient_called',
  QUEUE_UPDATED: 'queue_updated',
};

module.exports = { appEvents, EVENTS };
