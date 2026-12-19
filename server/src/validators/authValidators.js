import { body } from 'express-validator';

export const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6, max: 100 })
    .withMessage('Password must be at least 6 characters'),
  body('college')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 120 })
    .withMessage('College name cannot exceed 120 characters'),
  body('branch')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 80 })
    .withMessage('Branch cannot exceed 80 characters'),
  body('graduationYear')
    .optional({ values: 'null' })
    .custom((val) => val === '' || (Number.isInteger(Number(val)) && Number(val) >= 2000 && Number(val) <= 2040))
    .withMessage('Enter a valid graduation year between 2000 and 2040'),
];

export const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('college')
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage('College name cannot exceed 120 characters'),
  body('branch')
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Branch cannot exceed 80 characters'),
  body('graduationYear')
    .optional({ values: 'null' })
    .custom((val) => val === '' || (Number.isInteger(Number(val)) && Number(val) >= 2000 && Number(val) <= 2040))
    .withMessage('Enter a valid graduation year between 2000 and 2040'),
];
