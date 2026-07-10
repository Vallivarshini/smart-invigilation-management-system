import express from 'express';
import * as departmentController from '../controllers/department.controller.js';
import * as departmentValidator from '../validators/department.validator.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { ROLES } from '../utilities/constants.js';

const router = express.Router();

// Apply auth protection
router.use(protect);

// Read routes (Accessible by Admin, HOD, and Teacher)
router.get('/', departmentController.getDepartments);
router.get('/:id', departmentController.getDepartmentById);

// Write routes (Restricted to Admin and HOD only)
router.use(authorize(ROLES.ADMIN, ROLES.HOD));

router.post('/', departmentValidator.createDepartmentValidator, departmentController.createDepartment);
router.put('/:id', departmentValidator.updateDepartmentValidator, departmentController.updateDepartment);
router.delete('/:id', departmentController.deleteDepartment);

export default router;
