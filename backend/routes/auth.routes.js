import express from 'express';
import * as authController from '../controllers/auth.controller.js';
import * as authValidator from '../validators/auth.validator.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Public routes
router.post('/register', authValidator.registerValidator, authController.register);
router.post('/login', authValidator.loginValidator, authController.login);
router.post('/forgot-password', authValidator.forgotPasswordValidator, authController.forgotPassword);
router.post('/reset-password/:token', authValidator.resetPasswordValidator, authController.resetPassword);

// Protected routes
router.use(protect);
router.get('/me', authController.getMe);
router.patch('/change-password', authValidator.changePasswordValidator, authController.changePassword);

export default router;
