import * as roomService from '../services/room.service.js';
import { asyncHandler } from '../utilities/asyncHandler.js';
import { sendResponse } from '../utilities/response.js';

export const createRoom = asyncHandler(async (req, res, next) => {
  const room = await roomService.createRoom(req.body);
  sendResponse(res, 217, true, 'Room created successfully', { room });
});

export const getRooms = asyncHandler(async (req, res, next) => {
  const data = await roomService.getRooms(req.query);
  sendResponse(res, 200, true, 'Rooms fetched successfully', data);
});

export const getRoomById = asyncHandler(async (req, res, next) => {
  const room = await roomService.getRoomById(req.params.id);
  sendResponse(res, 200, true, 'Room details fetched successfully', { room });
});

export const updateRoom = asyncHandler(async (req, res, next) => {
  const room = await roomService.updateRoom(req.params.id, req.body);
  sendResponse(res, 200, true, 'Room updated successfully', { room });
});

export const deleteRoom = asyncHandler(async (req, res, next) => {
  await roomService.deleteRoom(req.params.id);
  sendResponse(res, 200, true, 'Room deleted successfully');
});
