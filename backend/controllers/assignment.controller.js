import * as assignmentService from '../services/assignment.service.js';
import { asyncHandler } from '../utilities/asyncHandler.js';
import { sendResponse } from '../utilities/response.js';

export const generateSchedule = asyncHandler(async (req, res, next) => {
  const result = await assignmentService.generateAutomaticSchedule();
  sendResponse(res, 201, true, 'Automatic invigilation schedule generated successfully', result);
});

export const getAssignments = asyncHandler(async (req, res, next) => {
  const data = await assignmentService.getAssignments(req.query);
  sendResponse(res, 200, true, 'Assignments fetched successfully', data);
});
