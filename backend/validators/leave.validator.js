import { body, param } from 'express-validator';
import { validateRequest } from '../middlewares/validation.middleware.js';

export const createLeaveValidator = [
  body('startDate')
    .isISO8601()
    .withMessage('Start date must be a valid ISO date')
    .toDate(),
  body('endDate')
    .isISO8601()
    .withMessage('End date must be a valid ISO date')
    .toDate()
    .custom((value, { req }) => {
      if (new Date(value) < new Date(req.body.startDate)) {
        throw new Error('End date must be greater than or equal to start date');
      }
      return true;
    }),
  body('reason')
    .trim()
    .notEmpty()
    .withMessage('Reason for leave is required'),
  validateRequest
];

export const updateLeaveStatusValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid leave ID'),
  body('status')
    .isIn(['Approved', 'Rejected'])
    .withMessage('Status must be Approved or Rejected'),
  body('adminComments')
    .optional()
    .trim(),
  validateRequest
];
