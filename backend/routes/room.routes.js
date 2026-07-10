import express from 'express';
import * as roomController from '../controllers/room.controller.js';
import * as roomValidator from '../validators/room.validator.js';
import { protect, authorize } from '../middlewares/auth.middleware.js';
import { ROLES } from '../utilities/constants.js';

const router = express.Router();

// Apply auth protection
router.use(protect);

// Read routes (Accessible by Admin, HOD, and Teacher)
router.get('/', roomController.getRooms);
router.get('/:id', roomController.getRoomById);

// Write routes (Restricted to Admin and HOD only)
router.use(authorize(ROLES.ADMIN, ROLES.HOD));

router.post('/', roomValidator.createRoomValidator, roomController.createRoom);
router.put('/:id', roomValidator.updateRoomValidator, roomController.updateRoom);
router.delete('/:id', roomController.deleteRoom);

export default router;
