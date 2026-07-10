import express from 'express';
import * as assignmentController from '../controllers/assignment.controller.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { ROLES } from '../utilities/constants.js';

const router = express.Router();

// Apply auth protection
router.use(protect);

// Read routes
router.get('/', assignmentController.getAssignments);

// Write routes (Restricted to Admin and HOD only)
router.post('/generate', authorize(ROLES.ADMIN, ROLES.HOD), assignmentController.generateSchedule);

export default router;
