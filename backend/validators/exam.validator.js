import { body, param } from 'express-validator';
import { validateRequest } from '../middlewares/validation.middleware.js';

const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;

export const createExamValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Exam name is required'),
  
  body('subject')
    .isMongoId()
    .withMessage('Subject must be a valid ID reference'),
  
  body('department')
    .isMongoId()
    .withMessage('Department must be a valid ID reference'),
  
  body('semester')
    .trim()
    .notEmpty()
    .withMessage('Semester is required'),
  
  body('date')
    .isISO8601()
    .withMessage('Please provide a valid ISO date'),
  
  body('session')
    .isIn(['Morning', 'Afternoon'])
    .withMessage('Session must be either Morning or Afternoon'),
  
  body('startTime')
    .matches(timeRegex)
    .withMessage('Start time must be in HH:MM (24-hour) format'),
  
  body('endTime')
    .matches(timeRegex)
    .withMessage('End time must be in HH:MM (24-hour) format'),
  
  body('room')
    .isMongoId()
    .withMessage('Room must be a valid ID reference'),
  
  body('numberOfStudents')
    .isInt({ min: 1 })
    .withMessage('Number of students must be a positive integer'),
    
  body('status')
    .optional()
    .isIn(['Scheduled', 'Completed', 'Cancelled'])
    .withMessage('Invalid status value'),
    
  validateRequest
];

export const updateExamValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid exam ID'),
    
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Exam name cannot be empty'),
  
  body('subject')
    .optional()
    .isMongoId()
    .withMessage('Subject must be a valid ID reference'),
  
  body('department')
    .optional()
    .isMongoId()
    .withMessage('Department must be a valid ID reference'),
  
  body('semester')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Semester cannot be empty'),
  
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid ISO date'),
  
  body('session')
    .optional()
    .isIn(['Morning', 'Afternoon'])
    .withMessage('Session must be either Morning or Afternoon'),
  
  body('startTime')
    .optional()
    .matches(timeRegex)
    .withMessage('Start time must be in HH:MM (24-hour) format'),
  
  body('endTime')
    .optional()
    .matches(timeRegex)
    .withMessage('End time must be in HH:MM (24-hour) format'),
  
  body('room')
    .optional()
    .isMongoId()
    .withMessage('Room must be a valid ID reference'),
  
  body('numberOfStudents')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Number of students must be a positive integer'),
    
  body('status')
    .optional()
    .isIn(['Scheduled', 'Completed', 'Cancelled'])
    .withMessage('Invalid status value'),
    
  validateRequest
];
