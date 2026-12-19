import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../utils/token.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, college, branch, graduationYear } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    college: college || '',
    branch: branch || '',
    graduationYear:
      graduationYear === '' || graduationYear === undefined || graduationYear === null
        ? null
        : Number(graduationYear),
  });

  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user._id);

  res.json({
    success: true,
    message: 'Logged in successfully',
    data: { user: user.toJSON(), token },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: { user: req.user },
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const allowed = {};
  if (req.body.name !== undefined) allowed.name = req.body.name;
  if (req.body.college !== undefined) allowed.college = req.body.college;
  if (req.body.branch !== undefined) allowed.branch = req.body.branch;
  if (req.body.graduationYear !== undefined) {
    allowed.graduationYear =
      req.body.graduationYear === '' || req.body.graduationYear === null
        ? null
        : Number(req.body.graduationYear);
  }

  const user = await User.findByIdAndUpdate(req.user._id, allowed, {
    new: true,
    runValidators: true,
  });

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
});
