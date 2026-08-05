const { error } = require('../utils/apiResponse');

// Usage: authorize('admin'), authorize('doctor', 'admin')
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return error(res, 401, 'Not authorized');
    }
    if (!allowedRoles.includes(req.user.role)) {
      return error(res, 403, `Role '${req.user.role}' is not permitted to access this resource`);
    }
    next();
  };
};

module.exports = { authorize };
