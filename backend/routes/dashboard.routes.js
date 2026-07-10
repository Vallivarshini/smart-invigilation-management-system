import express from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Apply auth protection
router.use(protect);

router.get('/stats', dashboardController.getStats);

export default router;
