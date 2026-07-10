import { body, param } from 'express-validator';
import { validateRequest } from '../middlewares/validation.middleware.js';

export const createTeacherValidator = [
  body('employeeId')
    .trim()
    .notEmpty()
    .withMessage('Employee ID is required')
    .isAlphanumeric()
    .withMessage('Employee ID must be alphanumeric'),
  
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^\+?[0-9\s-]{10,15}$/)
    .withMessage('Please provide a valid phone number (10 to 15 digits)'),
  
  body('department')
    .isMongoId()
    .withMessage('Department must be a valid ID reference'),
  
  body('designation')
    .trim()
    .notEmpty()
    .withMessage('Designation is required'),
  
  body('subjects')
    .optional()
    .isArray()
    .withMessage('Subjects must be an array'),
  
  body('subjects.*')
    .optional()
    .isMongoId()
    .withMessage('Each subject must be a valid ID reference'),
  
  body('maxDuties')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Maximum duties must be a positive integer'),
  
  body('experience')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Experience must be a positive integer representing years'),
  
  body('preferredTimeSlot')
    .optional()
    .isIn(['Morning', 'Afternoon', 'Evening', 'Any'])
    .withMessage('Invalid preferred time slot'),
  
  body('status')
    .optional()
    .isIn(['Active', 'Inactive'])
    .withMessage('Invalid status'),

  body('availabilityStatus')
    .optional()
    .isIn(['Available', 'Unavailable'])
    .withMessage('Invalid availability status'),
    
  body('leaveDates')
    .optional()
    .isArray()
    .withMessage('Leave dates must be an array'),

  body('leaveDates.*')
    .optional()
    .isISO8601()
    .withMessage('Each leave date must be a valid Date string'),

  validateRequest
];

export const updateTeacherValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid teacher ID'),

  body('employeeId')
    .optional()
    .trim()
    .isAlphanumeric()
    .withMessage('Employee ID must be alphanumeric'),
  
  body('name')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^\+?[0-9\s-]{10,15}$/)
    .withMessage('Please provide a valid phone number (10 to 15 digits)'),
  
  body('department')
    .optional()
    .isMongoId()
    .withMessage('Department must be a valid ID reference'),
  
  body('designation')
    .optional()
    .trim(),
  
  body('subjects')
    .optional()
    .isArray()
    .withMessage('Subjects must be an array'),
  
  body('subjects.*')
    .optional()
    .isMongoId()
    .withMessage('Each subject must be a valid ID reference'),
  
  body('maxDuties')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Maximum duties must be a positive integer'),
  
  body('experience')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Experience must be a positive integer representing years'),
  
  body('preferredTimeSlot')
    .optional()
    .isIn(['Morning', 'Afternoon', 'Evening', 'Any'])
    .withMessage('Invalid preferred time slot'),
  
  body('status')
    .optional()
    .isIn(['Active', 'Inactive'])
    .withMessage('Invalid status'),

  body('availabilityStatus')
    .optional()
    .isIn(['Available', 'Unavailable'])
    .withMessage('Invalid availability status'),
    
  body('leaveDates')
    .optional()
    .isArray()
    .withMessage('Leave dates must be an array'),

  body('leaveDates.*')
    .optional()
    .isISO8601()
    .withMessage('Each leave date must be a valid Date string'),

  validateRequest
];

export const bulkDeleteValidator = [
  body('ids')
    .isArray({ min: 1 })
    .withMessage('IDs list must be an array containing at least one item'),
  body('ids.*')
    .isMongoId()
    .withMessage('Each ID must be a valid Mongo ID'),
  validateRequest
];
