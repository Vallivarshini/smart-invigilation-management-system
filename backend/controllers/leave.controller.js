import * as leaveService from '../services/leave.service.js';
import { asyncHandler } from '../utilities/asyncHandler.js';
import { sendResponse } from '../utilities/response.js';

export const applyLeave = asyncHandler(async (req, res, next) => {
  const leave = await leaveService.applyForLeave(req.user, req.body);
  sendResponse(res, 217, true, 'Leave request submitted successfully', { leave });
});

export const getLeaves = asyncHandler(async (req, res, next) => {
  const data = await leaveService.getLeaves(req.query, req.user);
  sendResponse(res, 200, true, 'Leaves fetched successfully', data);
});

export const updateLeaveStatus = asyncHandler(async (req, res, next) => {
  const { status, adminComments } = req.body;
  const result = await leaveService.updateLeaveStatus(req.params.id, status, adminComments);
  sendResponse(res, 200, true, `Leave request has been ${status.toLowerCase()}`, result);
});

export const checkConflicts = asyncHandler(async (req, res, next) => {
  const { teacher, startDate, endDate } = req.query;
  const conflicts = await leaveService.checkLeaveConflicts(teacher, startDate, endDate);
  sendResponse(res, 200, true, 'Leave conflicts checked successfully', { conflicts });
});
