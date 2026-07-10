import { body, param } from 'express-validator';
import { validateRequest } from '../middlewares/validation.middleware.js';

export const createDepartmentValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Department name is required')
    .isLength({ max: 100 })
    .withMessage('Department name cannot exceed 100 characters'),
  body('code')
    .trim()
    .notEmpty()
    .withMessage('Department code is required')
    .isAlphanumeric()
    .withMessage('Department code must be alphanumeric')
    .isLength({ min: 2, max: 10 })
    .withMessage('Department code must be between 2 and 10 characters'),
  validateRequest
];

export const updateDepartmentValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid department ID'),
  body('name')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Department name cannot exceed 100 characters'),
  body('code')
    .optional()
    .trim()
    .isAlphanumeric()
    .withMessage('Department code must be alphanumeric')
    .isLength({ min: 2, max: 10 })
    .withMessage('Department code must be between 2 and 10 characters'),
  validateRequest
];
