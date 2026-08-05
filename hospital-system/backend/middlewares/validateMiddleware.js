const { validationResult } = require('express-validator');
const { error } = require('../utils/apiResponse');

// Runs after express-validator chains; returns 400 with meaningful details if any failed
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({ field: e.path, message: e.msg }));
    return error(res, 400, 'Validation failed', formatted);
  }
  next();
};

module.exports = validateRequest;
