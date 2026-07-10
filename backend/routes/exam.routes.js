import express from 'express';
import * as examController from '../controllers/exam.controller.js';
import * as examValidator from '../validators/exam.validator.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { uploadCSV } from '../middlewares/upload.middleware.js';
import { ROLES } from '../utilities/constants.js';

const router = express.Router();

// Apply auth protection
router.use(protect);

// Read routes (Accessible by Admin, HOD, and Teacher)
router.get('/', examController.getExams);
router.get('/:id', examController.getExamById);

// Write routes (Restricted to Admin and HOD only)
router.use(authorize(ROLES.ADMIN, ROLES.HOD));

router.post('/', examValidator.createExamValidator, examController.createExam);
router.put('/:id', examValidator.updateExamValidator, examController.updateExam);
router.delete('/:id', examController.deleteExam);

// CSV import for timetables
router.post('/import', uploadCSV, examController.importExams);

export default router;
