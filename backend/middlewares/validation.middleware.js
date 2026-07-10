import { validationResult } from 'express-validator';
import { AppError } from '../utilities/appError.js';

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMsg = errors.array().map(err => `${err.path}: ${err.msg}`).join(', ');
    return next(new AppError(errorMsg, 400));
  }
  next();
};
