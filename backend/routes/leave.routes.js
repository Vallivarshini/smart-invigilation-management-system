import express from 'express';
import * as leaveController from '../controllers/leave.controller.js';
import * as leaveValidator from '../validators/leave.validator.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { ROLES } from '../utilities/constants.js';

const router = express.Router();

// Apply auth protection
router.use(protect);

// Apply and view leaves (Accessible by all roles)
router.post('/', leaveValidator.createLeaveValidator, leaveController.applyLeave);
router.get('/', leaveController.getLeaves);

// View conflicts (Restricted to Admin and HOD)
router.get('/conflicts', authorize(ROLES.ADMIN, ROLES.HOD), leaveController.checkConflicts);

// Approve/Reject leaves (Restricted to Admin and HOD only)
router.put('/:id/status', authorize(ROLES.ADMIN, ROLES.HOD), leaveValidator.updateLeaveStatusValidator, leaveController.updateLeaveStatus);

export default router;
