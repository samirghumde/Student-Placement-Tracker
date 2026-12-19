import { body, param, query } from 'express-validator';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  WORK_MODES,
  SORT_FIELDS,
} from '../constants/application.js';

const isValidDateString = (val) =>
  typeof val === 'string' && !Number.isNaN(Date.parse(val));

const optionalUrl = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Job URL must be a string')
    .trim()
    .isLength({ max: 500 })
    .withMessage('Job URL cannot exceed 500 characters')
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Job URL must start with http:// or https://');

const optionalDate = (field, label) =>
  body(field)
    .optional({ values: 'null' })
    .custom((val) => val === '' || isValidDateString(val))
    .withMessage(`Please enter a valid ${label}`);

const commonApplicationFields = (isUpdate = false) => [
  (isUpdate ? body('company').optional() : body('company'))
    .isString()
    .withMessage('Company name must be a string')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 100 })
    .withMessage('Company name cannot exceed 100 characters'),
  (isUpdate ? body('role').optional() : body('role'))
    .isString()
    .withMessage('Job role must be a string')
    .trim()
    .notEmpty()
    .withMessage('Job role is required')
    .isLength({ max: 100 })
    .withMessage('Job role cannot exceed 100 characters'),
  body('status')
    .optional()
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}`),
  body('workMode')
    .optional()
    .isIn(WORK_MODES)
    .withMessage(`Work mode must be one of: ${WORK_MODES.join(', ')}`),
  body('location')
    .optional()
    .isString()
    .withMessage('Location must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Location cannot exceed 100 characters'),
  body('packageLpa')
    .optional({ values: 'null' })
    .custom((val) => {
      if (val === '' || val === undefined) return true;
      if (typeof val !== 'number' && typeof val !== 'string') return false;
      const num = Number(val);
      return Number.isFinite(num) && num >= 0 && num <= 1000;
    })
    .withMessage('Package must be a number between 0 and 1000 LPA'),
  (isUpdate ? body('applicationDate').optional() : body('applicationDate'))
    .notEmpty()
    .withMessage('Application date is required')
    .custom(isValidDateString)
    .withMessage('Please enter a valid application date'),
  optionalDate('interviewDate', 'interview date'),
  body('interviewRound')
    .optional()
    .isString()
    .withMessage('Interview round must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Interview round cannot exceed 100 characters'),
  optionalDate('deadline', 'deadline date'),
  optionalUrl('jobUrl'),
  body('recruiterName')
    .optional()
    .isString()
    .withMessage('Recruiter name must be a string')
    .trim()
    .isLength({ max: 80 })
    .withMessage('Recruiter name cannot exceed 80 characters'),
  body('recruiterEmail')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Recruiter email must be a string')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid recruiter email'),
  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes cannot exceed 2000 characters'),
  body('statusNote')
    .optional()
    .isString()
    .withMessage('Status note must be a string')
    .trim()
    .isLength({ max: 240 })
    .withMessage('Status note cannot exceed 240 characters'),
];

export const createApplicationValidator = commonApplicationFields(false);
export const updateApplicationValidator = [
  param('id').isMongoId().withMessage('Invalid application ID'),
  ...commonApplicationFields(true),
];

export const applicationIdValidator = [
  param('id').isMongoId().withMessage('Invalid application ID'),
];

export const updateStatusValidator = [
  param('id').isMongoId().withMessage('Invalid application ID'),
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 240 })
    .withMessage('Status note cannot exceed 240 characters'),
];

export const listApplicationsValidator = [
  query('search')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query cannot exceed 100 characters'),
  query('status')
    .optional({ values: 'falsy' })
    .isIn([...APPLICATION_STATUSES, 'All'])
    .withMessage('Invalid status filter'),
  query('jobType')
    .optional({ values: 'falsy' })
    .isIn([...JOB_TYPES, 'All'])
    .withMessage('Invalid job type filter'),
  query('workMode')
    .optional({ values: 'falsy' })
    .isIn([...WORK_MODES, 'All'])
    .withMessage('Invalid work mode filter'),
  query('sortBy')
    .optional({ values: 'falsy' })
    .isIn(Object.keys(SORT_FIELDS))
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional({ values: 'falsy' })
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  query('page')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be between 1 and 1000'),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
];
