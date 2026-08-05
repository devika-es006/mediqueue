const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');
const { success, error } = require('../utils/apiResponse');

// @desc   Register a new user (patient / doctor / admin)
// @route  POST /api/auth/register
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, specialization, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return error(res, 409, 'A user with this email already exists');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: role || 'patient',
    specialization: role === 'doctor' ? specialization : null,
    phone: phone || '',
  });

  const token = generateToken(user._id, user.role);

  return success(res, 201, 'User registered successfully', {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      specialization: user.specialization,
    },
  });
});

// @desc   Login and receive a JWT
// @route  POST /api/auth/login
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return error(res, 401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return error(res, 401, 'Invalid email or password');
  }

  const token = generateToken(user._id, user.role);

  return success(res, 200, 'Login successful', {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      specialization: user.specialization,
    },
  });
});

// @desc   Get currently logged in user's profile
// @route  GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  return success(res, 200, 'Profile fetched', { user: req.user });
});

module.exports = { registerUser, loginUser, getMe };
