import { body, param } from 'express-validator';
import { validateRequest } from '../middlewares/validation.middleware.js';

export const createRoomValidator = [
  body('roomNumber')
    .trim()
    .notEmpty()
    .withMessage('Room number is required')
    .isAlphanumeric()
    .withMessage('Room number must be alphanumeric'),
  body('blockName')
    .trim()
    .notEmpty()
    .withMessage('Block name is required'),
  body('floor')
    .isInt()
    .withMessage('Floor number must be an integer'),
  body('capacity')
    .isInt({ min: 1 })
    .withMessage('Capacity must be a positive integer'),
  body('status')
    .optional()
    .isIn(['Active', 'Inactive'])
    .withMessage('Invalid status value'),
  validateRequest
];

export const updateRoomValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid room ID'),
  body('roomNumber')
    .optional()
    .trim()
    .isAlphanumeric()
    .withMessage('Room number must be alphanumeric'),
  body('blockName')
    .optional()
    .trim(),
  body('floor')
    .optional()
    .isInt()
    .withMessage('Floor number must be an integer'),
  body('capacity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Capacity must be a positive integer'),
  body('status')
    .optional()
    .isIn(['Active', 'Inactive'])
    .withMessage('Invalid status value'),
  validateRequest
];
