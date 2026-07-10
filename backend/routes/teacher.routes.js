import express from 'express';
import * as teacherController from '../controllers/teacher.controller.js';
import * as teacherValidator from '../validators/teacher.validator.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { uploadCSV } from '../middlewares/upload.middleware.js';
import { ROLES } from '../utilities/constants.js';

const router = express.Router();

// Apply auth lock to all teacher endpoints
router.use(protect);

// Read-only operations allowed for all roles (Admin, HOD, Teacher)
router.get('/', teacherController.getTeachers);
router.get('/meta/departments', teacherController.getMetaDepartments);
router.get('/meta/subjects', teacherController.getMetaSubjects);
router.get('/:id', teacherController.getTeacherById);

// Write operations restricted to Admin and HOD only
router.use(authorize(ROLES.ADMIN, ROLES.HOD));

router.post('/', teacherValidator.createTeacherValidator, teacherController.createTeacher);
router.put('/:id', teacherValidator.updateTeacherValidator, teacherController.updateTeacher);
router.delete('/:id', teacherController.deleteTeacher);

// Bulk actions
router.post('/import', uploadCSV, teacherController.importTeachers);
router.post('/bulk-delete', teacherValidator.bulkDeleteValidator, teacherController.bulkDeleteTeachers); // Using POST for bulk deletes in some clients or DELETE with body. Let's make it POST /bulk-delete or DELETE /bulk. The prompt says "DELETE /teachers/bulk", let's map delete('/bulk') or post('/bulk-delete'). Let's expose both or route it. The user specified "DELETE /teachers/bulk", so let's do router.delete('/bulk', ...). Wait! Let's match the exact request: router.delete('/bulk', ...) and router.post('/import', ...)
router.delete('/:id', teacherValidator.bulkDeleteValidator, teacherController.bulkDeleteTeachers);

export default router;
