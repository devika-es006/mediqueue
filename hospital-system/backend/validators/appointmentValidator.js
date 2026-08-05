const { body, param, query } = require('express-validator');

const isValidObjectId = (value) => /^[0-9a-fA-F]{24}$/.test(value);

const createAppointmentValidator = [
  body('patient_id').custom(isValidObjectId).withMessage('Valid patient_id is required'),
  body('doctor_id').custom(isValidObjectId).withMessage('Valid doctor_id is required'),
  body('date')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be in YYYY-MM-DD format'),
  body('time_slot').trim().notEmpty().withMessage('time_slot is required'),
];

const appointmentIdParamValidator = [
  param('id').custom(isValidObjectId).withMessage('Valid appointment id is required'),
];

const doctorIdParamValidator = [
  param('doctorId').custom(isValidObjectId).withMessage('Valid doctorId is required'),
];

const updateStatusValidator = [
  param('id').custom(isValidObjectId).withMessage('Valid appointment id is required'),
  body('status')
    .isIn(['Pending', 'In Progress', 'Completed'])
    .withMessage('status must be one of: Pending, In Progress, Completed'),
];

const slotsQueryValidator = [
  query('doctor_id').custom(isValidObjectId).withMessage('Valid doctor_id is required'),
  query('date')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('date must be in YYYY-MM-DD format'),
];

module.exports = {
  createAppointmentValidator,
  appointmentIdParamValidator,
  doctorIdParamValidator,
  updateStatusValidator,
  slotsQueryValidator,
};
